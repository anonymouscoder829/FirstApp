import "server-only";

import { revalidatePath } from "next/cache";
import type { ZodTypeAny, output as ZodOutput } from "zod";
import { validationError } from "@/lib/api/errors";
import {
  apiCreated,
  apiOk,
  parseJsonBody,
  withApiHandler,
} from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/security";
import { uuidSchema } from "@/lib/api/schemas/admin";
import { parseSubdomainFromHost } from "@/lib/tenant/host";
import { getBackend } from "@/server/db";
import {
  assertTenantCanManageSection,
  assertTenantFeatureEnabled,
} from "@/server/security/capabilities";
import { requireTenantAccess } from "@/server/security/session";

/**
 * Resolves the active tenantId for any `/api/tenant/*` endpoint.
 * - For `tenant_admin`: ALWAYS derives tenantId from the authenticated profile.
 * - For `superuser`/`support` impersonation: uses `?tenantId=<uuid>` or host/header subdomain.
 */
export async function resolveTenantContext(request: Request) {
  const url = new URL(request.url);
  const queryTenantId = url.searchParams.get("tenantId");
  const querySubdomain =
    url.searchParams.get("subdomain") ||
    request.headers.get("x-tenant-subdomain") ||
    parseSubdomainFromHost(request.headers.get("host"));

  let resolvedTenantId = queryTenantId;
  if (!resolvedTenantId && querySubdomain) {
    resolvedTenantId = await getBackend().resolveTenantIdBySubdomain(querySubdomain);
  }

  return requireTenantAccess({
    requestedTenantId: resolvedTenantId,
  });
}

export function revalidateTenantSite(subdomain: string | null | undefined) {
  if (!subdomain) return;
  try {
    revalidatePath(`/site/${subdomain}`);
    if (subdomain.startsWith("demo-")) {
      revalidatePath("/preview", "layout");
    }
  } catch {
    // Non-fatal outside request context
  }
}

interface CrudConfig<
  TCreateSchema extends ZodTypeAny,
  TUpdateSchema extends ZodTypeAny,
  TOut,
> {
  table: string;
  /** Section plugin key enforced via Layer A + Layer B on EVERY mutation. */
  sectionKey: string;
  /** Optional extra Layer-B feature flag required for all access. */
  requiredFeatureKey?: string;
  createSchema: TCreateSchema;
  updateSchema: TUpdateSchema;
  orderBy?: string;
  ascending?: boolean;
  toDbCreate: (
    input: ZodOutput<TCreateSchema>,
    tenantId: string
  ) => Promise<Record<string, unknown>> | Record<string, unknown>;
  toDbUpdate: (
    input: ZodOutput<TUpdateSchema>,
    tenantId: string
  ) => Promise<Record<string, unknown>> | Record<string, unknown>;
  mapRow: (row: Record<string, unknown>) => TOut;
  beforeCreate?: (
    tenantId: string,
    input: ZodOutput<TCreateSchema>
  ) => Promise<void>;
  beforeDelete?: (tenantId: string, id: string) => Promise<void>;
}

export function createTenantCrudHandlers<
  TCreateSchema extends ZodTypeAny,
  TUpdateSchema extends ZodTypeAny,
  TOut,
>(config: CrudConfig<TCreateSchema, TUpdateSchema, TOut>) {
  const GET = withApiHandler(async (request: Request) => {
    const { tenantId, isImpersonating } = await resolveTenantContext(request);
    await assertTenantCanManageSection(tenantId, config.sectionKey, {
      isImpersonating,
      requireWritable: false,
    });
    if (config.requiredFeatureKey) {
      await assertTenantFeatureEnabled(
        tenantId,
        config.requiredFeatureKey,
        `Upgrade your plan to access "${config.sectionKey}".`
      );
    }
    const status = new URL(request.url).searchParams.get("status") ?? undefined;
    const rows = await getBackend().listContentRows(tenantId, config.table, {
      status,
      orderBy: config.orderBy ?? "position",
      ascending: config.ascending ?? true,
    });
    return apiOk(rows.map(config.mapRow));
  });

  const POST = withApiHandler(async (request: Request) => {
    assertSameOrigin(request);
    const { tenantId, isImpersonating } = await resolveTenantContext(request);
    const caps = await assertTenantCanManageSection(tenantId, config.sectionKey, {
      isImpersonating,
    });
    if (config.requiredFeatureKey) {
      await assertTenantFeatureEnabled(
        tenantId,
        config.requiredFeatureKey,
        `Upgrade your plan to add "${config.sectionKey}" items.`
      );
    }
    const body = await parseJsonBody(request, config.createSchema);
    if (config.beforeCreate) {
      await config.beforeCreate(tenantId, body);
    }
    const dbValues = await config.toDbCreate(body, tenantId);
    const created = await getBackend().createContentRow(
      tenantId,
      config.table,
      dbValues
    );
    revalidateTenantSite(caps.subdomain);
    return apiCreated(config.mapRow(created));
  });

  const PATCH = withApiHandler(
    async (request: Request, ctx: { params: Promise<{ id: string }> }) => {
      assertSameOrigin(request);
      const { tenantId, isImpersonating } = await resolveTenantContext(request);
      const caps = await assertTenantCanManageSection(tenantId, config.sectionKey, {
        isImpersonating,
      });
      if (config.requiredFeatureKey) {
        await assertTenantFeatureEnabled(
          tenantId,
          config.requiredFeatureKey,
          `Upgrade your plan to update "${config.sectionKey}".`
        );
      }
      const { id } = await ctx.params;
      if (!uuidSchema.safeParse(id).success) {
        throw validationError("Invalid item identifier.");
      }
      const body = await parseJsonBody(request, config.updateSchema);
      const patch = await config.toDbUpdate(body, tenantId);
      if (Object.keys(patch).length === 0) {
        throw validationError("Provide at least one field to update.");
      }
      const updated = await getBackend().updateContentRow(
        tenantId,
        config.table,
        id,
        patch
      );
      revalidateTenantSite(caps.subdomain);
      return apiOk(config.mapRow(updated));
    }
  );

  const DELETE = withApiHandler(
    async (request: Request, ctx: { params: Promise<{ id: string }> }) => {
      assertSameOrigin(request);
      const { tenantId, isImpersonating } = await resolveTenantContext(request);
      const caps = await assertTenantCanManageSection(tenantId, config.sectionKey, {
        isImpersonating,
      });
      if (config.requiredFeatureKey) {
        await assertTenantFeatureEnabled(
          tenantId,
          config.requiredFeatureKey,
          `Upgrade your plan to delete "${config.sectionKey}" items.`
        );
      }
      const { id } = await ctx.params;
      if (!uuidSchema.safeParse(id).success) {
        throw validationError("Invalid item identifier.");
      }
      if (config.beforeDelete) {
        await config.beforeDelete(tenantId, id);
      }
      await getBackend().deleteContentRow(tenantId, config.table, id);
      revalidateTenantSite(caps.subdomain);
      return apiOk({ deletedId: id });
    }
  );

  return { GET, POST, PATCH, DELETE };
}

export async function assertTenantFeature(
  tenantId: string,
  featureKey: string,
  message: string
): Promise<void> {
  await assertTenantFeatureEnabled(tenantId, featureKey, message);
}

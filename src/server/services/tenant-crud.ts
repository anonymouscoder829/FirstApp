import "server-only";

import type { ZodTypeAny, output as ZodOutput } from "zod";
import { AppError, validationError } from "@/lib/api/errors";
import {
  apiCreated,
  apiOk,
  parseJsonBody,
  withApiHandler,
} from "@/lib/api/response";
import { uuidSchema } from "@/lib/api/schemas/admin";
import { parseSubdomainFromHost } from "@/lib/tenant/host";
import { getBackend } from "@/server/db";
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

interface CrudConfig<
  TCreateSchema extends ZodTypeAny,
  TUpdateSchema extends ZodTypeAny,
  TOut,
> {
  table: string;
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
}

export function createTenantCrudHandlers<
  TCreateSchema extends ZodTypeAny,
  TUpdateSchema extends ZodTypeAny,
  TOut,
>(config: CrudConfig<TCreateSchema, TUpdateSchema, TOut>) {
  const GET = withApiHandler(async (request: Request) => {
    const { tenantId } = await resolveTenantContext(request);
    const status = new URL(request.url).searchParams.get("status") ?? undefined;
    const rows = await getBackend().listContentRows(tenantId, config.table, {
      status,
      orderBy: config.orderBy ?? "position",
      ascending: config.ascending ?? true,
    });
    return apiOk(rows.map(config.mapRow));
  });

  const POST = withApiHandler(async (request: Request) => {
    const { tenantId } = await resolveTenantContext(request);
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
    return apiCreated(config.mapRow(created));
  });

  const PATCH = withApiHandler(
    async (request: Request, ctx: { params: Promise<{ id: string }> }) => {
      const { tenantId } = await resolveTenantContext(request);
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
      return apiOk(config.mapRow(updated));
    }
  );

  const DELETE = withApiHandler(
    async (request: Request, ctx: { params: Promise<{ id: string }> }) => {
      const { tenantId } = await resolveTenantContext(request);
      const { id } = await ctx.params;
      if (!uuidSchema.safeParse(id).success) {
        throw validationError("Invalid item identifier.");
      }
      await getBackend().deleteContentRow(tenantId, config.table, id);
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
  const features = await getBackend().getTenantEffectiveFeatures(tenantId);
  if (!features[featureKey]) {
    throw new AppError(403, "FEATURE_DISABLED", message);
  }
}

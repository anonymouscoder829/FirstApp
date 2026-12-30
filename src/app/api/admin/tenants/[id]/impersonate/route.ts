import { validationError } from "@/lib/api/errors";
import { apiOk, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { impersonateTenantSchema, uuidSchema } from "@/lib/api/schemas/admin";
import { getBackend } from "@/server/db";
import { requireAdmin } from "@/server/security/session";

export const POST = withApiHandler(
  async (request: Request, ctx: { params: Promise<{ id: string }> }) => {
    const actor = await requireAdmin();
    const { id } = await ctx.params;
    if (!uuidSchema.safeParse(id).success) {
      throw validationError("Invalid tenant identifier.");
    }
    const body = await parseJsonBody(request, impersonateTenantSchema);
    const backend = getBackend();
    const detail = await backend.getTenantDetail(id);

    const audit = await backend.writeAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      tenantId: detail.tenant.id,
      tenantLabel: `${detail.tenant.businessName} (${detail.tenant.subdomain})`,
      action: "Logged in as tenant",
      metadata: { reason: body.reason },
    });

    const params = new URLSearchParams({
      tenantId: detail.tenant.id,
      tenant: detail.tenant.subdomain,
      type: detail.tenant.businessType,
      theme: detail.tenant.themeSlug,
    });

    return apiOk({
      auditId: audit.id,
      targetUrl: `/tenant-admin?${params.toString()}`,
    });
  }
);

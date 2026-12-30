import { validationError } from "@/lib/api/errors";
import { apiOk, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { updateTenantSchema, uuidSchema } from "@/lib/api/schemas/admin";
import { getBackend } from "@/server/db";
import { requireAdmin, requireSuperuser } from "@/server/security/session";

export const GET = withApiHandler(
  async (_request: Request, ctx: { params: Promise<{ id: string }> }) => {
    await requireAdmin();
    const { id } = await ctx.params;
    if (!uuidSchema.safeParse(id).success) {
      throw validationError("Invalid tenant identifier.");
    }
    const detail = await getBackend().getTenantDetail(id);
    return apiOk(detail);
  }
);

export const PATCH = withApiHandler(
  async (request: Request, ctx: { params: Promise<{ id: string }> }) => {
    const actor = await requireAdmin();
    const { id } = await ctx.params;
    if (!uuidSchema.safeParse(id).success) {
      throw validationError("Invalid tenant identifier.");
    }
    const body = await parseJsonBody(request, updateTenantSchema);
    const updated = await getBackend().updateTenant(actor, id, body);
    return apiOk(updated);
  }
);

export const DELETE = withApiHandler(
  async (_request: Request, ctx: { params: Promise<{ id: string }> }) => {
    const actor = await requireSuperuser();
    const { id } = await ctx.params;
    if (!uuidSchema.safeParse(id).success) {
      throw validationError("Invalid tenant identifier.");
    }
    await getBackend().deleteTenant(actor, id);
    return apiOk({ deletedId: id });
  }
);

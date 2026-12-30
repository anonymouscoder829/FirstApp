import { validationError } from "@/lib/api/errors";
import { apiOk, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { updateLeadSchema, uuidSchema } from "@/lib/api/schemas/admin";
import { getBackend } from "@/server/db";
import { requireAdmin, requireSuperuser } from "@/server/security/session";

export const PATCH = withApiHandler(
  async (request: Request, ctx: { params: Promise<{ id: string }> }) => {
    const actor = await requireAdmin();
    const { id } = await ctx.params;
    if (!uuidSchema.safeParse(id).success) {
      throw validationError("Invalid lead identifier.");
    }
    const body = await parseJsonBody(request, updateLeadSchema);
    const updated = await getBackend().updateDemoLead(actor, id, body);
    return apiOk(updated);
  }
);

export const DELETE = withApiHandler(
  async (_request: Request, ctx: { params: Promise<{ id: string }> }) => {
    const actor = await requireSuperuser();
    const { id } = await ctx.params;
    if (!uuidSchema.safeParse(id).success) {
      throw validationError("Invalid lead identifier.");
    }
    await getBackend().deleteDemoLead(actor, id);
    return apiOk({ deletedId: id });
  }
);

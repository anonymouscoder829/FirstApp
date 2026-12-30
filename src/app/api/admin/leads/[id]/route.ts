import { validationError } from "@/lib/api/errors";
import { apiOk, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { updateLeadSchema, uuidSchema } from "@/lib/api/schemas/admin";
import { getBackend } from "@/server/db";
import { requireAdmin } from "@/server/security/session";

export const PATCH = withApiHandler(
  async (request: Request, ctx: { params: Promise<{ id: string }> }) => {
    await requireAdmin();
    const { id } = await ctx.params;
    if (!uuidSchema.safeParse(id).success) {
      throw validationError("Invalid lead identifier.");
    }
    const body = await parseJsonBody(request, updateLeadSchema);
    const updated = await getBackend().updateDemoLead(id, body);
    return apiOk(updated);
  }
);

import { validationError } from "@/lib/api/errors";
import { apiOk, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { updateStaffSchema, uuidSchema } from "@/lib/api/schemas/admin";
import { getBackend } from "@/server/db";
import { requireSuperuser } from "@/server/security/session";

export const PATCH = withApiHandler(
  async (request: Request, ctx: { params: Promise<{ id: string }> }) => {
    const actor = await requireSuperuser();
    const { id } = await ctx.params;
    if (!uuidSchema.safeParse(id).success) {
      throw validationError("Invalid staff identifier.");
    }
    const body = await parseJsonBody(request, updateStaffSchema);
    const updated = await getBackend().updateStaff(actor, id, body);
    return apiOk(updated);
  }
);

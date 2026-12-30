import { validationError } from "@/lib/api/errors";
import { apiOk, withApiHandler } from "@/lib/api/response";
import { uuidSchema } from "@/lib/api/schemas/admin";
import { getBackend } from "@/server/db";
import { requireSuperuser } from "@/server/security/session";

export const POST = withApiHandler(
  async (_request: Request, ctx: { params: Promise<{ id: string }> }) => {
    const actor = await requireSuperuser();
    const { id } = await ctx.params;
    if (!uuidSchema.safeParse(id).success) {
      throw validationError("Invalid tenant identifier.");
    }
    const credentials = await getBackend().resetTenantPassword(actor, id);
    return apiOk(credentials);
  }
);

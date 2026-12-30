import { validationError } from "@/lib/api/errors";
import { apiOk, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { setFeatureOverrideSchema, uuidSchema } from "@/lib/api/schemas/admin";
import { getBackend } from "@/server/db";
import { requireSuperuser } from "@/server/security/session";

export const PUT = withApiHandler(
  async (request: Request, ctx: { params: Promise<{ id: string }> }) => {
    const actor = await requireSuperuser();
    const { id } = await ctx.params;
    if (!uuidSchema.safeParse(id).success) {
      throw validationError("Invalid tenant identifier.");
    }
    const body = await parseJsonBody(request, setFeatureOverrideSchema);
    const featureOverrides = await getBackend().setTenantFeatureOverride(
      actor,
      id,
      body.featureKey,
      body.enabled
    );
    return apiOk({ featureOverrides });
  }
);

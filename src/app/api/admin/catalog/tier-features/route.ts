import { apiOk, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { updateTierFeatureSchema } from "@/lib/api/schemas/admin";
import { getBackend } from "@/server/db";
import { requireSuperuser } from "@/server/security/session";

export const PUT = withApiHandler(async (request: Request) => {
  const actor = await requireSuperuser();
  const body = await parseJsonBody(request, updateTierFeatureSchema);
  const tierFeatures = await getBackend().updateTierFeature(
    actor,
    body.planTier,
    body.featureKey,
    body.enabled
  );
  return apiOk({ tierFeatures });
});

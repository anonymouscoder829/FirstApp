import { apiOk, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { reorderBusinessTypeSectionsSchema } from "@/lib/api/schemas/admin";
import { getBackend } from "@/server/db";
import { requireSuperuser } from "@/server/security/session";

export const POST = withApiHandler(async (request: Request) => {
  const actor = await requireSuperuser();
  const body = await parseJsonBody(request, reorderBusinessTypeSectionsSchema);
  const matrix = await getBackend().reorderBusinessTypeSections(
    actor,
    body.businessTypeKey,
    body.orderedSectionKeys
  );
  return apiOk(matrix);
});

import { apiOk, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { upsertBusinessTypeSectionSchema } from "@/lib/api/schemas/admin";
import { getBackend } from "@/server/db";
import { requireSuperuser } from "@/server/security/session";

export const PUT = withApiHandler(async (request: Request) => {
  const actor = await requireSuperuser();
  const body = await parseJsonBody(request, upsertBusinessTypeSectionSchema);
  const matrix = await getBackend().upsertBusinessTypeSection(actor, body);
  return apiOk(matrix);
});

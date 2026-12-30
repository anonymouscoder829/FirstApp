import { apiOk, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { bulkUpdateSectionsSchema } from "@/lib/api/schemas/tenant";
import { getBackend } from "@/server/db";
import { resolveTenantContext } from "@/server/services/tenant-crud";

export const PUT = withApiHandler(async (request: Request) => {
  const { tenantId } = await resolveTenantContext(request);
  const body = await parseJsonBody(request, bulkUpdateSectionsSchema);
  const sections = await getBackend().replaceTenantSections(tenantId, body.sections);
  return apiOk(sections);
});

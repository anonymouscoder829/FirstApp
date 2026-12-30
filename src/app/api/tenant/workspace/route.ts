import { apiOk, withApiHandler } from "@/lib/api/response";
import { getBackend } from "@/server/db";
import { resolveTenantContext } from "@/server/services/tenant-crud";

export const GET = withApiHandler(async (request: Request) => {
  const { tenantId } = await resolveTenantContext(request);
  const workspace = await getBackend().getTenantWorkspace(tenantId);
  return apiOk(workspace);
});

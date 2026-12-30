import { apiOk, withApiHandler } from "@/lib/api/response";
import { getBackend } from "@/server/db";
import { resolveTenantContext } from "@/server/services/tenant-crud";

export const GET = withApiHandler(async (request: Request) => {
  const { tenantId, isImpersonating } = await resolveTenantContext(request);
  const workspace = await getBackend().getTenantWorkspace(tenantId);
  return apiOk({
    ...workspace,
    // Never trap impersonating platform admins in a tenant's password modal
    mustChangePassword: isImpersonating ? false : workspace.mustChangePassword,
    isImpersonating,
  });
});

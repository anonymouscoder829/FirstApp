import {
  apiCreated,
  apiOk,
  parseJsonBody,
  parseQueryParams,
  withApiHandler,
} from "@/lib/api/response";
import {
  createTenantSchema,
  tenantListQuerySchema,
} from "@/lib/api/schemas/admin";
import { getBackend } from "@/server/db";
import { requireAdmin, requireSuperuser } from "@/server/security/session";

export const GET = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const query = parseQueryParams(request, tenantListQuerySchema);
  const { items, total } = await getBackend().listTenants(query);
  return apiOk(items, {
    total,
    page: query.page,
    pageSize: query.pageSize,
  });
});

export const POST = withApiHandler(async (request: Request) => {
  const actor = await requireSuperuser();
  const body = await parseJsonBody(request, createTenantSchema);
  const created = await getBackend().createTenant(actor, body);
  return apiCreated(created);
});

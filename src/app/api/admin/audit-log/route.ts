import { apiOk, parseQueryParams, withApiHandler } from "@/lib/api/response";
import { auditQuerySchema } from "@/lib/api/schemas/admin";
import { getBackend } from "@/server/db";
import { requireAdmin } from "@/server/security/session";

export const GET = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const query = parseQueryParams(request, auditQuerySchema);
  const { items, total } = await getBackend().listAuditLogs(query);
  return apiOk(items, {
    total,
    page: query.page,
    pageSize: query.pageSize,
  });
});

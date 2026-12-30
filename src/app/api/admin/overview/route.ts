import { apiOk, withApiHandler } from "@/lib/api/response";
import { getBackend } from "@/server/db";
import { requireAdmin } from "@/server/security/session";

export const GET = withApiHandler(async () => {
  await requireAdmin();
  const overview = await getBackend().getAdminOverview();
  return apiOk(overview);
});

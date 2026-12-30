import { apiOk, withApiHandler } from "@/lib/api/response";
import { getBackend } from "@/server/db";
import { requireAdmin } from "@/server/security/session";

export const GET = withApiHandler(async () => {
  await requireAdmin();
  const leads = await getBackend().listDemoLeads();
  return apiOk(leads);
});

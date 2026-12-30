import { apiOk, withApiHandler } from "@/lib/api/response";
import { getBackend } from "@/server/db";
import { requireAdmin } from "@/server/security/session";

export const GET = withApiHandler(async (request: Request) => {
  await requireAdmin();
  const slug = new URL(request.url).searchParams.get("slug") ?? "";
  const result = await getBackend().checkSubdomainAvailability(slug);
  return apiOk(result);
});

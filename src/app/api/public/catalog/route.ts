import { apiOk, withApiHandler } from "@/lib/api/response";
import { getBackend } from "@/server/db";

export const GET = withApiHandler(async () => {
  const catalog = await getBackend().getPlatformCatalog();
  return apiOk(catalog);
});

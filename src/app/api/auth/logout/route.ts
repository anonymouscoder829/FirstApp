import { apiOk, withApiHandler } from "@/lib/api/response";
import { getBackend } from "@/server/db";

export const POST = withApiHandler(async () => {
  await getBackend().signOut();
  return apiOk({ signedOut: true });
});

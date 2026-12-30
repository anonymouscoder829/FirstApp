import { apiOk, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/security";
import { getBackend } from "@/server/db";

export const POST = withApiHandler(async (request: Request) => {
  assertSameOrigin(request);
  await getBackend().signOut();
  return apiOk({ signedOut: true });
});

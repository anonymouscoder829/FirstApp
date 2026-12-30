import { apiOk, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/security";
import { changePasswordSchema } from "@/lib/api/schemas/auth";
import { getBackend } from "@/server/db";
import { requireAuth } from "@/server/security/session";

export const POST = withApiHandler(async (request: Request) => {
  assertSameOrigin(request);
  const user = await requireAuth();
  const body = await parseJsonBody(request, changePasswordSchema);

  await getBackend().updateOwnPassword(user.id, body.newPassword);

  return apiOk({ mustChangePassword: false });
});

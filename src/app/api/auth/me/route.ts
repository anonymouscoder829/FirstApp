import { apiOk, withApiHandler } from "@/lib/api/response";
import { requireAuth } from "@/server/security/session";

export const GET = withApiHandler(async () => {
  const user = await requireAuth();
  return apiOk({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
      subdomain: user.subdomain,
      mustChangePassword: user.mustChangePassword,
    },
  });
});

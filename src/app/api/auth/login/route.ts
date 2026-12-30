import { forbidden } from "@/lib/api/errors";
import { assertRateLimit, getClientIp } from "@/lib/api/rate-limit";
import { apiOk, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/security";
import { loginSchema } from "@/lib/api/schemas/auth";
import { parseSubdomainFromHost } from "@/lib/tenant/host";
import { getBackend } from "@/server/db";

export const POST = withApiHandler(async (request: Request) => {
  assertSameOrigin(request);
  const ip = getClientIp(request);
  assertRateLimit(`login:${ip}`, { maxRequests: 15, windowMs: 60_000 });

  const body = await parseJsonBody(request, loginSchema);
  const backend = getBackend();
  const profile = await backend.signInWithPassword(body.email, body.password);

  if (body.scope === "admin") {
    if (profile.role !== "superuser" && profile.role !== "support") {
      await backend.signOut();
      throw forbidden("This account does not have platform admin access.");
    }
  } else {
    if (profile.role !== "tenant_admin") {
      await backend.signOut();
      throw forbidden("Please use the platform admin login for staff accounts.");
    }

    // Verify tenant host matches the authenticated user's assigned subdomain
    const hostSubdomain =
      parseSubdomainFromHost(request.headers.get("host")) ||
      request.headers.get("x-tenant-subdomain") ||
      body.subdomain ||
      null;

    if (
      hostSubdomain &&
      profile.subdomain &&
      hostSubdomain.toLowerCase() !== profile.subdomain.toLowerCase()
    ) {
      await backend.signOut();
      throw forbidden("This account belongs to a different business website.");
    }
  }

  await backend.recordLoginTimestamp(profile.id);

  if (body.scope === "admin") {
    await backend.writeAuditLog({
      actorId: profile.id,
      actorName: profile.name,
      actorRole: profile.role,
      tenantId: null,
      tenantLabel: "Platform",
      action: "Admin signed in",
      metadata: { role: profile.role },
    });
  }

  return apiOk({
    user: {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      role: profile.role,
      tenantId: profile.tenantId,
      subdomain: profile.subdomain,
      mustChangePassword: profile.mustChangePassword,
    },
  });
});

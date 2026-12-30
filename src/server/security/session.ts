import "server-only";

import { AppError, forbidden, unauthorized } from "@/lib/api/errors";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { SessionProfile } from "@/server/types";

/**
 * Resolves the currently authenticated user's profile from the database.
 * NEVER trusts JWT user_metadata or client-supplied role/tenant headers.
 */
export async function getSessionProfile(): Promise<SessionProfile | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select(
      "id, full_name, email, role, tenant_id, must_change_password, active, tenants(subdomain)"
    )
    .eq("id", user.id)
    .eq("active", true)
    .maybeSingle();

  if (profileError || !profile) return null;

  const tenantJoin = profile.tenants as { subdomain?: string } | { subdomain?: string }[] | null;
  const subdomain = Array.isArray(tenantJoin)
    ? tenantJoin[0]?.subdomain ?? null
    : tenantJoin?.subdomain ?? null;

  return {
    id: profile.id,
    name: profile.full_name,
    email: profile.email,
    role: profile.role as SessionProfile["role"],
    tenantId: profile.tenant_id,
    subdomain,
    mustChangePassword: Boolean(profile.must_change_password),
    active: Boolean(profile.active),
  };
}

export async function requireAuth(): Promise<SessionProfile> {
  const session = await getSessionProfile();
  if (!session) throw unauthorized("Please sign in to continue.");
  return session;
}

export async function requireAdmin(): Promise<SessionProfile> {
  const session = await requireAuth();
  if (session.role !== "superuser" && session.role !== "support") {
    throw forbidden("Platform administrator access is required.");
  }
  return session;
}

export async function requireSuperuser(): Promise<SessionProfile> {
  const session = await requireAuth();
  if (session.role !== "superuser") {
    throw forbidden("Only a superuser can perform this action.");
  }
  return session;
}

/**
 * Authorizes access to a tenant workspace & content APIs.
 * - For `tenant_admin`: ALWAYS derives tenantId from `session.tenantId`
 *   (ignores any client-supplied tenantId) and blocks access until
 *   `mustChangePassword` is cleared.
 * - For `superuser`/`support`: requires explicit `requestedTenantId` (or
 *   `requestedSubdomain` resolved by the caller).
 */
export async function requireTenantAccess(options?: {
  requestedTenantId?: string | null;
  allowPendingPasswordChange?: boolean;
}): Promise<{ session: SessionProfile; tenantId: string; isImpersonating: boolean }> {
  const session = await requireAuth();

  if (session.role === "tenant_admin") {
    if (!session.tenantId) {
      throw forbidden("No tenant workspace is linked to this account.");
    }
    if (options?.requestedTenantId && options.requestedTenantId !== session.tenantId) {
      throw forbidden("You cannot access another business's workspace.");
    }
    if (session.mustChangePassword && !options?.allowPendingPasswordChange) {
      throw new AppError(
        403,
        "PASSWORD_CHANGE_REQUIRED",
        "Please change your temporary password before continuing."
      );
    }
    return {
      session,
      tenantId: session.tenantId,
      isImpersonating: false,
    };
  }

  // Platform admin impersonation / support view
  if (!options?.requestedTenantId) {
    throw forbidden("Specify a tenantId when accessing tenant data as platform admin.");
  }

  return {
    session,
    tenantId: options.requestedTenantId,
    isImpersonating: true,
  };
}

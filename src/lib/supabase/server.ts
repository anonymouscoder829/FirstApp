import "server-only";

import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { getPublicSupabaseConfig } from "@/lib/env";

/**
 * Sanitizes cookie options so sessions are strictly HOST-ONLY.
 * Never sets a wildcard `domain` (e.g. `.elite.com`), preventing cross-subdomain
 * cookie leakage between the platform admin and tenant sites.
 */
export function toHostOnlyCookieOptions(
  options?: CookieOptions
): CookieOptions {
  const isProd = process.env.NODE_ENV === "production";
  const safe: CookieOptions = {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    ...options,
  };
  delete safe.domain;
  return safe;
}

/**
 * Server-side Supabase client for Route Handlers & Server Components.
 * Respects PostgreSQL RLS using the caller's session cookie.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  const { url, key } = getPublicSupabaseConfig();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, toHostOnlyCookieOptions(options));
          }
        } catch {
          // Called from a Server Component where cookie mutation is ignored;
          // middleware refreshes the session cookie on the next request.
        }
      },
    },
  });
}

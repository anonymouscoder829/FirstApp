import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getPublicSupabaseConfig } from "@/lib/env";
import { toHostOnlyCookieOptions } from "@/lib/supabase/server";
import { parseSubdomainFromHost } from "@/lib/tenant/host";

/**
 * Global Edge/Node Middleware:
 *  1. Refreshes Supabase Auth session cookies using STRICT HOST-ONLY cookies
 *     (never wildcard `.elite.com`), keeping platform and tenant sessions isolated.
 *  2. Routes `<slug>.elite.com` (and `<slug>.localhost:3000`):
 *       - `/admin`  -> rewrites to `/tenant-admin` with `x-tenant-subdomain` header
 *       - `/api/*`  -> passes through with `x-tenant-subdomain` header
 *       - `/` etc.  -> rewrites to `/site/<slug>` (handles 404 & HTTP 503 inactive check)
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get("host");
  const subdomain = parseSubdomainFromHost(host);

  const requestHeaders = new Headers(request.headers);
  if (subdomain) {
    requestHeaders.set("x-tenant-subdomain", subdomain);
  }

  let response: NextResponse;
  if (subdomain && !pathname.startsWith("/api/")) {
    const rewriteUrl = request.nextUrl.clone();
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      rewriteUrl.pathname = "/tenant-admin";
      response = NextResponse.rewrite(rewriteUrl, {
        request: { headers: requestHeaders },
      });
    } else if (pathname.startsWith("/_next/") || pathname.includes(".")) {
      response = NextResponse.next({ request: { headers: requestHeaders } });
    } else {
      // Return a genuine HTTP 503 Service Unavailable for suspended tenants
      try {
        const { url, key } = getPublicSupabaseConfig();
        const checkRes = await fetch(
          `${url}/rest/v1/tenants?subdomain=eq.${encodeURIComponent(subdomain)}&select=status&limit=1`,
          {
            headers: {
              apikey: key,
              Authorization: `Bearer ${key}`,
            },
            cache: "no-store",
          }
        );
        if (checkRes.ok) {
          const rows = (await checkRes.json()) as Array<{ status?: string }>;
          if (rows.length > 0 && rows[0]?.status === "inactive") {
            return new NextResponse(
              `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Website Temporarily Unavailable</title></head><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f6f7f9;font-family:system-ui,-apple-system,sans-serif;color:#111827;padding:24px;text-align:center"><main style="max-width:420px;background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:32px"><p style="margin:0;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#6b7280">503 · Temporarily unavailable</p><h1 style="margin:10px 0 8px;font-size:22px;letter-spacing:-.02em">This website is paused</h1><p style="margin:0;font-size:14px;line-height:1.6;color:#525866">This business page is currently inactive. Please check back later or contact the business owner directly.</p></main></body></html>`,
              {
                status: 503,
                headers: {
                  "Content-Type": "text/html; charset=utf-8",
                  "Cache-Control": "no-store",
                  "Retry-After": "3600",
                },
              }
            );
          }
        }
      } catch {
        // Fall through to /site/[subdomain] which handles errors gracefully
      }

      rewriteUrl.pathname = `/site/${subdomain}${pathname === "/" ? "" : pathname}`;
      response = NextResponse.rewrite(rewriteUrl, {
        request: { headers: requestHeaders },
      });
    }
  } else {
    response = NextResponse.next({ request: { headers: requestHeaders } });
  }

  // Only refresh auth cookies when env vars are configured
  try {
    const { url, key } = getPublicSupabaseConfig();
    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, toHostOnlyCookieOptions(options));
          }
        },
      },
    });
    // Triggers token refresh if nearing expiry
    await supabase.auth.getUser();
  } catch {
    // Missing env vars during static build or edge boot should not crash requests
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};

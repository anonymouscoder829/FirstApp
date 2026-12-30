import { getPrimaryDomain } from "@/lib/env";

const PLATFORM_RESERVED_HOSTS = new Set([
  "www",
  "admin",
  "super",
  "api",
  "app",
  "demo",
]);

/**
 * Extracts tenant subdomain slug from an incoming HTTP Host header.
 * Supports:
 *  - Production: `hk.elite.com` -> `"hk"`
 *  - Local dev:  `hk.localhost:3000` -> `"hk"`
 * Returns `null` for the apex domain (`elite.com`, `www.elite.com`, `localhost:3000`),
 * platform hosts (`admin.elite.com`, `api.elite.com`), or raw IP addresses.
 */
export function parseSubdomainFromHost(rawHost: string | null): string | null {
  if (!rawHost) return null;

  const host = rawHost.split(":")[0]?.trim().toLowerCase() ?? "";
  if (!host || host === "localhost" || /^\d+\.\d+\.\d+\.\d+$/.test(host)) {
    return null;
  }

  const primaryDomain = getPrimaryDomain();

  let candidate: string | null = null;
  if (host === primaryDomain || host === `www.${primaryDomain}`) {
    return null;
  }

  if (host.endsWith(`.${primaryDomain}`)) {
    candidate = host.slice(0, -(primaryDomain.length + 1));
  } else if (host.endsWith(".localhost")) {
    candidate = host.slice(0, -".localhost".length);
  } else {
    return null;
  }

  // Reject nested subdomains (e.g. a.b.elite.com) and reserved names
  if (!candidate || candidate.includes(".") || PLATFORM_RESERVED_HOSTS.has(candidate)) {
    return null;
  }

  if (!/^[a-z0-9]([a-z0-9-]{0,48}[a-z0-9])?$/.test(candidate)) {
    return null;
  }

  return candidate;
}

export function isReservedSubdomain(slug: string): boolean {
  const clean = slug.trim().toLowerCase();
  return PLATFORM_RESERVED_HOSTS.has(clean) || clean.startsWith("demo-");
}

export function buildTenantUrls(slug: string) {
  const clean = slug.trim().toLowerCase();
  const primaryDomain = getPrimaryDomain();
  const domain = `${clean}.${primaryDomain}`;
  return {
    domain,
    websiteUrl: `https://${domain}`,
    adminUrl: `https://${domain}/admin`,
  };
}

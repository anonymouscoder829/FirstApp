import { getPrimaryDomain } from "@/lib/env";

/**
 * Builds the tenant's real live website URL for the current runtime:
 * - Local dev (`localhost:3000`): `http://<slug>.localhost:3000`
 * - Production (`elite.com`):     `https://<slug>.elite.com`
 */
export function getLiveTenantUrl(subdomain: string): string {
  const clean = subdomain.trim().toLowerCase();
  if (typeof window !== "undefined") {
    const host = window.location.host;
    if (host.includes("localhost")) {
      const port = window.location.port ? `:${window.location.port}` : "";
      return `${window.location.protocol}//${clean}.localhost${port}`;
    }
  }
  return `https://${clean}.${getPrimaryDomain()}`;
}

export function getDisplayTenantDomain(subdomain: string): string {
  return `${subdomain.trim().toLowerCase()}.${getPrimaryDomain()}`;
}

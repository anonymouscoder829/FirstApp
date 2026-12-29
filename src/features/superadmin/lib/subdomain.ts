export const PRIMARY_DOMAIN = "elite.com";

export const RESERVED_SUBDOMAINS = [
  "www",
  "admin",
  "super",
  "api",
  "app",
  "demo",
] as const;

export const MIN_SUBDOMAIN_LENGTH = 2;
export const MAX_SUBDOMAIN_LENGTH = 50;

/**
 * Formats a Business name into a compact subdomain slug (e.g. "Sri Lakshmi" -> "srilakshmi").
 */
export function suggestDomainFromBusinessName(businessName: string): string {
  return businessName
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_SUBDOMAIN_LENGTH);
}

/**
 * Sanitizes manual Domain name input while typing.
 */
export function sanitizeDomainInput(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, MAX_SUBDOMAIN_LENGTH);
}

export type SubdomainCheckStatus =
  | "idle"
  | "invalid"
  | "reserved"
  | "taken"
  | "available";

export interface SubdomainValidationResult {
  status: SubdomainCheckStatus;
  message: string;
}

export function validateSubdomain(
  rawSlug: string,
  existingSubdomains: string[]
): SubdomainValidationResult {
  const slug = rawSlug.trim().toLowerCase();
  if (!slug) {
    return { status: "idle", message: "" };
  }

  if (slug.length < MIN_SUBDOMAIN_LENGTH) {
    return {
      status: "invalid",
      message: `Must be at least ${MIN_SUBDOMAIN_LENGTH} characters.`,
    };
  }

  if (slug.length > MAX_SUBDOMAIN_LENGTH) {
    return {
      status: "invalid",
      message: `Must be ${MAX_SUBDOMAIN_LENGTH} characters or fewer.`,
    };
  }

  if (slug.startsWith("-") || slug.endsWith("-") || !/^[a-z0-9-]+$/.test(slug)) {
    return {
      status: "invalid",
      message: "Use lowercase letters, numbers or single hyphens only.",
    };
  }

  if (
    RESERVED_SUBDOMAINS.includes(
      slug as (typeof RESERVED_SUBDOMAINS)[number]
    ) ||
    slug.startsWith("demo-")
  ) {
    return {
      status: "reserved",
      message: `"${slug}" is reserved for platform use.`,
    };
  }

  const taken = existingSubdomains.some((item) => item.toLowerCase() === slug);
  if (taken) {
    return {
      status: "taken",
      message: `${slug}.${PRIMARY_DOMAIN} is already taken.`,
    };
  }

  return {
    status: "available",
    message: `${slug}.${PRIMARY_DOMAIN} is available`,
  };
}

/**
 * Builds public tenant URLs matching wildcard subdomain routing:
 * - Website: https://<slug>.elite.com
 * - Admin:   https://<slug>.elite.com/admin
 */
export function getTenantUrls(slug: string) {
  const clean = slug.trim().toLowerCase();
  const domain = `${clean}.${PRIMARY_DOMAIN}`;
  return {
    domain,
    productionUrl: `https://${domain}`,
    adminUrl: `https://${domain}/admin`,
  };
}

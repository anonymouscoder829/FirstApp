import { BUSINESS_TYPES, getBusinessTypeManifest } from "@/config/business-types";
import type { PublicStorefrontData } from "@/server/db/contract";
import type { BusinessCategory } from "@/types/template";
import type { BrandIdentity, SectionCopyConfig } from "./types";

/** Built dynamically from the Business Type plugin registry. */
export const BUSINESS_COPY: Record<BusinessCategory, SectionCopyConfig> =
  Object.fromEntries(BUSINESS_TYPES.map((bt) => [bt.key, bt.publicCopy]));

export function getBusinessCopy(
  key: string | null | undefined
): SectionCopyConfig {
  return getBusinessTypeManifest(key).publicCopy;
}

/**
 * Single source of truth for spreading business identity fields (logo, name,
 * address, contacts, socials) consistently across every section and SEO tags.
 */
export function buildBrandIdentity(data: PublicStorefrontData): BrandIdentity {
  const primaryBranch =
    data.branches.find((b) => b.isPrimary) ?? data.branches[0];

  return {
    businessName: data.tenant.businessName,
    logoText: data.tenant.logoText || data.tenant.businessName,
    headerLogoUrl: data.tenant.headerLogoUrl,
    primaryLogoUrl: data.tenant.primaryLogoUrl,
    faviconUrl: data.tenant.faviconUrl,
    address: primaryBranch?.address ?? "",
    primaryPhone: primaryBranch?.phone ?? "",
    secondaryPhone: primaryBranch?.secondaryPhone ?? "",
    email: primaryBranch?.email ?? "",
    whatsappNumber:
      primaryBranch?.whatsappNumber || primaryBranch?.phone || "",
    hours: primaryBranch?.hours ?? "",
    orderCutoffNote: primaryBranch?.orderCutoffNote ?? "",
    mapUrl: primaryBranch?.mapUrl ?? null,
    socialLinks: {
      facebook: primaryBranch?.socialLinks?.facebook || undefined,
      instagram: primaryBranch?.socialLinks?.instagram || undefined,
      youtube: primaryBranch?.socialLinks?.youtube || undefined,
    },
  };
}

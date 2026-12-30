import "server-only";

import { AppError, forbidden, notFound, tenantInactive } from "@/lib/api/errors";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getBackend } from "@/server/db";

export interface TenantCapabilities {
  tenantId: string;
  subdomain: string;
  status: "trial" | "active" | "inactive";
  businessTypeId: string;
  businessTypeKey: string;
  effectiveFeatures: Record<string, boolean>;
  enabledSections: Set<string>;
  requiredSections: Set<string>;
  sectionRequiredFeature: Map<string, string | null>;
}

/**
 * Loads the authoritative server-side capabilities for a tenant across:
 *   - Tenant lifecycle status
 *   - Layer A: section_definitions + business_type_sections
 *   - Layer B: effectiveFeatures (tier defaults + tenant overrides)
 */
export async function getTenantCapabilities(
  tenantId: string
): Promise<TenantCapabilities> {
  const admin = createSupabaseAdminClient();
  const { data: tenant, error } = await admin
    .from("tenants")
    .select("id, subdomain, status, business_type_id, business_types(key)")
    .eq("id", tenantId)
    .maybeSingle();

  if (error || !tenant) throw notFound("Tenant workspace not found.");

  const btJoin = tenant.business_types as
    | { key?: string }
    | Array<{ key?: string }>
    | null;
  const businessTypeKey = Array.isArray(btJoin)
    ? btJoin[0]?.key ?? "bakery"
    : btJoin?.key ?? "bakery";

  const [defsRes, btsRes, effectiveFeatures] = await Promise.all([
    admin
      .from("section_definitions")
      .select("key, is_active, is_required, required_feature_key"),
    admin
      .from("business_type_sections")
      .select("section_key, enabled")
      .eq("business_type_id", tenant.business_type_id),
    getBackend().getTenantEffectiveFeatures(tenantId),
  ]);

  const activeDefs = new Set<string>();
  const requiredSections = new Set<string>();
  const sectionRequiredFeature = new Map<string, string | null>();

  for (const d of defsRes.data ?? []) {
    if (d.is_active) activeDefs.add(String(d.key));
    if (d.is_required) requiredSections.add(String(d.key));
    sectionRequiredFeature.set(
      String(d.key),
      d.required_feature_key ? String(d.required_feature_key) : null
    );
  }

  const enabledSections = new Set<string>();
  for (const b of btsRes.data ?? []) {
    const key = String(b.section_key);
    if (b.enabled && activeDefs.has(key)) {
      enabledSections.add(key);
    }
  }

  return {
    tenantId: String(tenant.id),
    subdomain: String(tenant.subdomain),
    status: String(tenant.status) as TenantCapabilities["status"],
    businessTypeId: String(tenant.business_type_id),
    businessTypeKey,
    effectiveFeatures,
    enabledSections,
    requiredSections,
    sectionRequiredFeature,
  };
}

/**
 * Enforces that a tenant can mutate a specific section (blocks both disabled
 * Layer A sections AND locked Layer B plan features — zero UI/API gap!).
 */
export async function assertTenantCanManageSection(
  tenantId: string,
  sectionKey: string,
  options?: { isImpersonating?: boolean; requireWritable?: boolean }
): Promise<TenantCapabilities> {
  const caps = await getTenantCapabilities(tenantId);

  if (
    options?.requireWritable !== false &&
    caps.status === "inactive" &&
    !options?.isImpersonating
  ) {
    throw tenantInactive(
      "Your website is currently suspended. Contact support or renew your plan to make edits."
    );
  }

  if (!caps.enabledSections.has(sectionKey)) {
    throw new AppError(
      403,
      "SECTION_DISABLED",
      `The "${sectionKey}" section is not enabled for your website.`
    );
  }

  const requiredFeature = caps.sectionRequiredFeature.get(sectionKey) ?? null;
  if (requiredFeature && !caps.effectiveFeatures[requiredFeature]) {
    throw new AppError(
      403,
      "FEATURE_DISABLED",
      `Upgrade your plan to manage "${sectionKey}".`
    );
  }

  return caps;
}

export async function assertTenantFeatureEnabled(
  tenantId: string,
  featureKey: string,
  message: string
): Promise<void> {
  const features = await getBackend().getTenantEffectiveFeatures(tenantId);
  if (!features[featureKey]) {
    throw new AppError(403, "FEATURE_DISABLED", message);
  }
}

export async function assertTenantWritable(
  tenantId: string,
  isImpersonating: boolean
): Promise<TenantCapabilities> {
  const caps = await getTenantCapabilities(tenantId);
  if (caps.status === "inactive" && !isImpersonating) {
    throw forbidden(
      "Your website is currently suspended. Contact support to reactivate before making edits."
    );
  }
  return caps;
}

/**
 * Maps every media upload folder to its owning section so a tenant cannot
 * upload images for a section that is disabled for their Business Type.
 */
export function mapMediaFolderToSectionKey(folder: string): string | null {
  switch (folder) {
    case "logos":
      return "header"; // Brand logo is always allowed on active sites
    case "slides":
      return "hero";
    case "catalogue":
      return "catalogue";
    case "gallery":
      return "gallery";
    case "highlights":
      return "highlights";
    case "team":
      return "team";
    case "about":
      return "about";
    default:
      return null;
  }
}

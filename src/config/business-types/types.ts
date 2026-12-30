import type { SectionCopyConfig } from "@/features/site-renderer/engine/types";
import type { BusinessOwnerLabels } from "@/features/tenant-admin/lib/labels";
import type { TemplateConfig } from "@/types/template";

export interface ThemePreset extends TemplateConfig {
  /** Short 1-line marketing summary displayed in the Canva theme modal. */
  summary: string;
}

export interface CatalogueFieldSchema {
  /** Attribute key stored in `catalogue_items.attributes` (e.g. "weight", "cycle", "duration", "unit"). */
  extraFieldKey: string;
  extraFieldLabel: string;
  extraFieldPlaceholder: string;
  /** Optional segmented tag selector stored in `catalogue_items.attributes[tagKey]`. */
  tagFieldKey?: string;
  tagLabel?: string;
  tagOptions?: string[];
}

export interface ShowcaseMeta {
  sampleSubdomain: string;
  sampleBrand: string;
  sampleHeroTitle: string;
  sampleHeroSubtitle: string;
  sampleItems: [string, string, string];
  includedFeatures: string[];
}

/**
 * Single Source of Truth manifest for a Business Type plugin.
 * Adding a new Business Type requires ONLY:
 *   1. One manifest file under `src/config/business-types/plugins/<key>.ts`
 *   2. Registering it in `src/config/business-types/index.ts`
 *   3. Seeding its DB rows in `business_types`, `themes`, `business_type_sections`,
 *      and optional `demo-<key>` tenant.
 */
export interface BusinessTypeManifest {
  key: string;
  name: string;
  shortLabel: string;
  tagline: string;
  /** Sidebar hub label grouping catalogue + schedule + team in Tenant Admin. */
  hubLabel: string;
  schedulePlaceholder: string;
  adminLabels: BusinessOwnerLabels;
  catalogueSchema: CatalogueFieldSchema;
  publicCopy: SectionCopyConfig;
  showcase: ShowcaseMeta;
  assistantKeywords: string[];
  assistantPitch: string;
  themes: ThemePreset[];
}

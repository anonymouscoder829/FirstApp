import type { TemplateConfig } from "@/types/template";
import { bakeryManifest } from "./plugins/bakery";
import { boutiqueManifest } from "./plugins/boutique";
import { cafeManifest } from "./plugins/cafe";
import { groceryManifest } from "./plugins/grocery";
import { gymManifest } from "./plugins/gym";
import { marketManifest } from "./plugins/market";
import { salonManifest } from "./plugins/salon";
import type { BusinessTypeManifest, ThemePreset } from "./types";

/**
 * SINGLE SOURCE OF TRUTH — Business Type Plugin Registry.
 * To add a new Business Type, create one file under `./plugins/<key>.ts`
 * and add it to this array. Zero changes needed in UI components or API routes.
 */
export const BUSINESS_TYPES: BusinessTypeManifest[] = [
  bakeryManifest,
  gymManifest,
  salonManifest,
  boutiqueManifest,
  cafeManifest,
  marketManifest,
  groceryManifest,
];

export const BUSINESS_TYPE_MAP: Record<string, BusinessTypeManifest> =
  Object.fromEntries(BUSINESS_TYPES.map((bt) => [bt.key, bt]));

export const BUSINESS_TYPE_KEYS: string[] = BUSINESS_TYPES.map((bt) => bt.key);

/**
 * Always returns a valid manifest — falls back to the first registered type
 * if a brand-new DB row exists before its frontend manifest is registered.
 */
export function getBusinessTypeManifest(key: string | null | undefined): BusinessTypeManifest {
  const clean = (key ?? "").trim().toLowerCase();
  return BUSINESS_TYPE_MAP[clean] ?? BUSINESS_TYPES[0];
}

export function isRegisteredBusinessType(key: string | null | undefined): boolean {
  if (!key) return false;
  return key.trim().toLowerCase() in BUSINESS_TYPE_MAP;
}

export function getBusinessTypeLabel(key: string | null | undefined): string {
  const clean = (key ?? "").trim().toLowerCase();
  if (clean in BUSINESS_TYPE_MAP) return BUSINESS_TYPE_MAP[clean].name;
  return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : "Business";
}

export const ALL_THEME_PRESETS: ThemePreset[] = BUSINESS_TYPES.flatMap(
  (bt) => bt.themes
);

export const ALL_TEMPLATES: TemplateConfig[] = ALL_THEME_PRESETS;

export const TEMPLATES_BY_CATEGORY: Record<string, TemplateConfig[]> =
  Object.fromEntries(BUSINESS_TYPES.map((bt) => [bt.key, bt.themes]));

export const CATEGORY_LABELS: Record<string, string> = Object.fromEntries(
  BUSINESS_TYPES.map((bt) => [bt.key, bt.name])
);

export function getThemePreset(
  category: string,
  slug: string
): ThemePreset | undefined {
  return ALL_THEME_PRESETS.find(
    (t) => t.category === category && t.slug === slug
  );
}

export type { BusinessTypeManifest, ThemePreset } from "./types";

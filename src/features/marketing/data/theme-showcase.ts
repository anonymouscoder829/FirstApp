import {
  ALL_THEME_PRESETS,
  getBusinessTypeManifest,
} from "@/config/business-types";
import { getThemeKey } from "@/lib/preview";
import type { ThemeShowcaseItem } from "@/types/marketing";
import type {
  BusinessCategory,
  CatalogVariant,
  HeroVariant,
  NavbarVariant,
} from "@/types/template";

const navbarLabels: Record<NavbarVariant, string> = {
  nav_1: "Balanced header",
  nav_2: "Centered header",
  nav_3: "Minimal header",
};

const heroLabels: Record<HeroVariant, string> = {
  split: "Split hero",
  slider: "Slide showcase",
  full: "Full-width hero",
};

const catalogLabels: Record<CatalogVariant, string> = {
  grid: "Card grid",
  tabs: "Tabbed categories",
  list: "Editorial list",
};

export function formatLayoutSummary(
  navbar: NavbarVariant,
  hero: HeroVariant,
  catalog: CatalogVariant
): string {
  return `${navbarLabels[navbar]} · ${heroLabels[hero]} · ${catalogLabels[catalog]}`;
}

/** Dynamically generated from the Business Type plugin registry. */
export const themeShowcaseItems: ThemeShowcaseItem[] = ALL_THEME_PRESETS.map(
  (preset) => {
    const manifest = getBusinessTypeManifest(preset.category);
    const key = getThemeKey(preset.category, preset.slug);
    const meta = manifest.showcase;

    return {
      key,
      template: preset,
      businessTypeLabel: manifest.name,
      summary: preset.summary,
      layoutSummary: formatLayoutSummary(
        preset.layout.navbar,
        preset.layout.hero,
        preset.layout.catalog
      ),
      sampleSubdomain: meta.sampleSubdomain,
      sampleBrand: meta.sampleBrand,
      sampleHeroTitle: meta.sampleHeroTitle,
      sampleHeroSubtitle: meta.sampleHeroSubtitle,
      sampleItems: meta.sampleItems,
      includedFeatures: meta.includedFeatures,
    };
  }
);

export function findThemeShowcaseItem(
  key: string | null | undefined
): ThemeShowcaseItem | undefined {
  if (!key) return undefined;
  return themeShowcaseItems.find((item) => item.key === key);
}

export function getShowcaseItemsByBusinessType(
  filter: "all" | BusinessCategory
): ThemeShowcaseItem[] {
  if (filter === "all") return themeShowcaseItems;
  return themeShowcaseItems.filter(
    (item) => item.template.category === filter
  );
}

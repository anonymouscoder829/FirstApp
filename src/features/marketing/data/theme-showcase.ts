import { categoryLabels, templates } from "@/templates";
import { getThemeKey } from "@/lib/preview";
import type { ThemeShowcaseItem } from "@/types/marketing";
import type {
  BusinessCategory,
  CatalogVariant,
  HeroVariant,
  NavbarVariant,
} from "@/types/template";

interface BusinessTypeShowcaseMeta {
  sampleSubdomain: string;
  sampleBrand: string;
  sampleHeroTitle: string;
  sampleHeroSubtitle: string;
  sampleItems: [string, string, string];
  includedFeatures: string[];
}

const businessTypeMeta: Record<BusinessCategory, BusinessTypeShowcaseMeta> = {
  bakery: {
    sampleSubdomain: "hk.elite.com",
    sampleBrand: "HK Bakery",
    sampleHeroTitle: "Today's specials",
    sampleHeroSubtitle: "Fresh from the oven. Order on WhatsApp.",
    sampleItems: ["Sourdough", "Butter buns", "Plum cake"],
    includedFeatures: [
      "Menu & daily specials board",
      "Custom cake enquiry form",
      "One-tap WhatsApp order button",
      "Gallery, hours & Google reviews",
    ],
  },
  gym: {
    sampleSubdomain: "ironfit.elite.com",
    sampleBrand: "IronFit Gym",
    sampleHeroTitle: "Book a free trial",
    sampleHeroSubtitle: "Strength plans, guided classes & coaches.",
    sampleItems: ["Strength", "HIIT", "Personal"],
    includedFeatures: [
      "Plans & pricing showcase",
      "Class & batch timetable",
      "Free trial booking request",
      "Trainers, gallery & reviews",
    ],
  },
  salon: {
    sampleSubdomain: "lumi.elite.com",
    sampleBrand: "Lumi Salon",
    sampleHeroTitle: "Book your visit",
    sampleHeroSubtitle: "Hair, skin & grooming rituals.",
    sampleItems: ["Haircut", "Color", "Facial"],
    includedFeatures: [
      "Service menu with pricing",
      "Offers & bridal packages",
      "Appointment request form",
      "Stylists, lookbook & reviews",
    ],
  },
};

const themeSummaries: Record<string, string> = {
  "bakery/warm-oven":
    "Classic cream and espresso palette with warm serif headings built for artisan bakeries.",
  "bakery/sweet-studio":
    "Soft pastel aesthetic with rounded cards and an interactive hero slider for patisseries.",
  "bakery/daily-bread":
    "Airy, minimalist layout that keeps your daily loaves and pricing effortless to scan.",
  "gym/iron":
    "High-contrast black and crimson styling with bold uppercase typography for strength gyms.",
  "gym/pulse":
    "Dark modern theme energized with neon accents, hero slides, and tabbed programs.",
  "gym/balance":
    "Calm sage and white studio look tailored for yoga, pilates, and wellness spaces.",
  "salon/luxe":
    "Refined black and gold editorial aesthetic with elegant serif typography for premium salons.",
  "salon/bloom":
    "Gentle blush and white palette designed for beauty studios, skin clinics, and bridal artists.",
  "salon/sharp":
    "Clean charcoal and white contemporary layout suited for modern unisex salons and barbers.",
};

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

export const themeShowcaseItems: ThemeShowcaseItem[] = templates.map(
  (template) => {
    const key = getThemeKey(template.category, template.slug);
    const meta = businessTypeMeta[template.category];

    return {
      key,
      template,
      businessTypeLabel: categoryLabels[template.category],
      summary:
        themeSummaries[key] ??
        `Ready-made ${categoryLabels[template.category].toLowerCase()} theme tailored for local businesses.`,
      layoutSummary: formatLayoutSummary(
        template.layout.navbar,
        template.layout.hero,
        template.layout.catalog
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

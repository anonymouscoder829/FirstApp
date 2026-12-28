export type BusinessCategory = "bakery" | "gym" | "salon";

export type NavbarVariant = "nav_1" | "nav_2" | "nav_3";
export type HeroVariant = "split" | "slider" | "full";
export type CatalogVariant = "grid" | "tabs" | "list";

export interface TemplateColors {
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
  border: string;
  heroBg: string;
  heroText: string;
}

export interface TemplateConfig {
  slug: string;
  name: string;
  category: BusinessCategory;
  description: string;
  layout: {
    navbar: NavbarVariant;
    hero: HeroVariant;
    catalog: CatalogVariant;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
    headingTransform?: "none" | "uppercase";
    headingWeight: number;
    letterSpacing: string;
  };
  radius: string;
  colors: TemplateColors;
}

export interface DemoSlide {
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  gradient: string;
}

export interface DemoCatalogItem {
  id: string;
  name: string;
  category: string;
  price: string;
  description: string;
  badge?: string;
}

export interface DemoHighlight {
  label: string;
  value: string;
}

export interface DemoSiteData {
  category: BusinessCategory;
  businessName: string;
  subdomain: string;
  tagline: string;
  aboutHeading: string;
  aboutText: string;
  ctaLabel: string;
  navLinks: { label: string; href: string }[];
  slides: DemoSlide[];
  catalogHeading: string;
  catalogSubheading: string;
  items: DemoCatalogItem[];
  highlights: DemoHighlight[];
  contact: {
    address: string;
    phone: string;
    hours: string;
    whatsapp: string;
  };
}

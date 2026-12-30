/** Open-ended business type key driven by the plugin registry & database. */
export type BusinessCategory = string;

export type NavbarVariant = "nav_1" | "nav_2" | "nav_3";
export type HeroVariant = "split" | "slider" | "full";
export type CatalogVariant = "grid" | "tabs" | "list";
export type AboutVariant = "about_1";
export type ContactVariant = "contact_1";
export type FooterVariant = "footer_1";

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
  /** Divider border color used inside hero cards/sections */
  heroBorder: string;
}

export interface TemplateTypography {
  headingFont: string;
  bodyFont: string;
  headingTransform?: "none" | "uppercase";
  headingWeight: number;
  letterSpacing: string;
}

export interface TemplateLayout {
  navbar: NavbarVariant;
  hero: HeroVariant;
  catalog: CatalogVariant;
  about?: AboutVariant;
  contact?: ContactVariant;
  footer?: FooterVariant;
}

export interface TemplateConfig {
  slug: string;
  name: string;
  category: BusinessCategory;
  description: string;
  layout: TemplateLayout;
  typography: TemplateTypography;
  radius: string;
  colors: TemplateColors;
}

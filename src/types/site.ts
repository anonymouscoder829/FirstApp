import type { BusinessCategory } from "./template";

export interface SiteNavLink {
  label: string;
  href: string;
}

export interface SiteHeroSlide {
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  gradient: string;
}

export interface SiteCatalogItem {
  id: string;
  name: string;
  category: string;
  price: string;
  description: string;
  badge?: string;
}

export interface SiteHighlight {
  label: string;
  value: string;
}

export interface SiteContactInfo {
  address: string;
  phone: string;
  hours: string;
  whatsapp: string;
}

export interface SiteContent {
  category: BusinessCategory;
  businessName: string;
  subdomain: string;
  tagline: string;
  aboutHeading: string;
  aboutText: string;
  ctaLabel: string;
  navLinks: SiteNavLink[];
  slides: SiteHeroSlide[];
  catalogHeading: string;
  catalogSubheading: string;
  items: SiteCatalogItem[];
  highlights: SiteHighlight[];
  contact: SiteContactInfo;
}

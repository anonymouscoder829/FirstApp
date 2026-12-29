import type { BusinessCategory, TemplateConfig } from "./template";

export interface StepItem {
  number: string;
  title: string;
  description: string;
  meta: string;
  icon: "message" | "rocket" | "sliders";
}

export interface ThemeShowcaseItem {
  key: string;
  template: TemplateConfig;
  businessTypeLabel: string;
  summary: string;
  layoutSummary: string;
  sampleSubdomain: string;
  sampleBrand: string;
  sampleHeroTitle: string;
  sampleHeroSubtitle: string;
  sampleItems: [string, string, string];
  includedFeatures: string[];
}

export interface FeatureItem {
  title: string;
  description: string;
  icon: "globe" | "layout" | "inbox" | "media" | "whatsapp" | "star";
}

export type BillingCycle = "monthly" | "yearly";

export interface PricingPlan {
  id: "normal" | "pro" | "super";
  name: string;
  tagline: string;
  monthlyPrice: string;
  yearlyPrice: string;
  monthlyNote: string;
  yearlyNote: string;
  ctaLabel: string;
  badge?: string;
  featured?: boolean;
  features: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

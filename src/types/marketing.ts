export interface StepItem {
  number: string;
  title: string;
  description: string;
}

export interface ThemePreviewCard {
  id: string;
  title: string;
  description: string;
  subdomain: string;
  brand: string;
  bannerText: string;
  href: string;
  colors: {
    canvas: string;
    brand: string;
    bannerBg: string;
    bannerText: string;
    block: string;
  };
}

export interface FeatureItem {
  title: string;
  description: string;
}

export interface PricingPlan {
  name: string;
  price: string;
  period: string;
  yearlyNote: string;
  badge?: string;
  featured?: boolean;
  features: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

import type { BusinessCategory, TemplateConfig } from "@/types/template";
import { warmOvenTemplate } from "./bakery/warm-oven";
import { sweetStudioTemplate } from "./bakery/sweet-studio";
import { dailyBreadTemplate } from "./bakery/daily-bread";
import { ironTemplate } from "./gym/iron";
import { pulseTemplate } from "./gym/pulse";
import { balanceTemplate } from "./gym/balance";
import { luxeTemplate } from "./salon/luxe";
import { bloomTemplate } from "./salon/bloom";
import { sharpTemplate } from "./salon/sharp";

export const templates: TemplateConfig[] = [
  warmOvenTemplate,
  sweetStudioTemplate,
  dailyBreadTemplate,
  ironTemplate,
  pulseTemplate,
  balanceTemplate,
  luxeTemplate,
  bloomTemplate,
  sharpTemplate,
];

export const templatesByCategory: Record<BusinessCategory, TemplateConfig[]> = {
  bakery: [warmOvenTemplate, sweetStudioTemplate, dailyBreadTemplate],
  gym: [ironTemplate, pulseTemplate, balanceTemplate],
  salon: [luxeTemplate, bloomTemplate, sharpTemplate],
};

export const categoryLabels: Record<BusinessCategory, string> = {
  bakery: "Bakery",
  gym: "Gym",
  salon: "Salon",
};

export const categoryOrder: BusinessCategory[] = ["bakery", "gym", "salon"];

export function getTemplate(
  category: string,
  slug: string
): TemplateConfig | undefined {
  return templates.find((t) => t.category === category && t.slug === slug);
}

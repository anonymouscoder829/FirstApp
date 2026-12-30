import {
  ALL_TEMPLATES,
  BUSINESS_TYPE_KEYS,
  CATEGORY_LABELS,
  TEMPLATES_BY_CATEGORY,
  getThemePreset,
} from "@/config/business-types";
import type { BusinessCategory, TemplateConfig } from "@/types/template";

export const templates: TemplateConfig[] = ALL_TEMPLATES;

export const templatesByCategory: Record<BusinessCategory, TemplateConfig[]> =
  TEMPLATES_BY_CATEGORY;

export const categoryLabels: Record<BusinessCategory, string> = CATEGORY_LABELS;

export const categoryOrder: BusinessCategory[] = BUSINESS_TYPE_KEYS;

export function getTemplate(
  category: string,
  slug: string
): TemplateConfig | undefined {
  return getThemePreset(category, slug);
}

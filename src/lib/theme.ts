import type { CSSProperties } from "react";
import type { TemplateConfig } from "@/types/template";

/** Maps a TemplateConfig's design tokens into scoped CSS custom properties. */
export function buildThemeVars(template: TemplateConfig): CSSProperties {
  return {
    "--tpl-bg": template.colors.bg,
    "--tpl-surface": template.colors.surface,
    "--tpl-surface-alt": template.colors.surfaceAlt,
    "--tpl-text": template.colors.text,
    "--tpl-muted": template.colors.muted,
    "--tpl-accent": template.colors.accent,
    "--tpl-accent-text": template.colors.accentText,
    "--tpl-border": template.colors.border,
    "--tpl-hero-bg": template.colors.heroBg,
    "--tpl-hero-text": template.colors.heroText,
    "--tpl-hero-border": template.colors.heroBorder,
    "--tpl-heading-font": template.typography.headingFont,
    "--tpl-body-font": template.typography.bodyFont,
    "--tpl-heading-transform": template.typography.headingTransform ?? "none",
    "--tpl-heading-weight": String(template.typography.headingWeight),
    "--tpl-letter-spacing": template.typography.letterSpacing,
    "--tpl-radius": template.radius,
  } as CSSProperties;
}

import type { CSSProperties } from "react";
import type { TemplateConfig } from "@/types/template";

/** Parses a #RRGGBB hex string into relative luminance (0..1). */
export function isDarkColor(hex: string): boolean {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance < 0.45;
}

/**
 * Clamps extreme template radii (e.g. 22px) so form inputs and admin cards
 * stay balanced and comfortable while preserving the theme's personality.
 */
function clampRadius(raw: string, maxPx: number): string {
  const parsed = Number.parseFloat(raw);
  if (Number.isNaN(parsed)) return "10px";
  return `${Math.min(Math.max(parsed, 4), maxPx)}px`;
}

/**
 * Maps a TemplateConfig's exact colors, typography, and radius into
 * scoped --adm-* CSS custom properties for the Tenant Admin Panel.
 */
export function buildAdminThemeVars(template: TemplateConfig): CSSProperties {
  const dark = isDarkColor(template.colors.bg);

  return {
    "--adm-bg": template.colors.bg,
    "--adm-surface": template.colors.surface,
    "--adm-surface-alt": template.colors.surfaceAlt,
    "--adm-text": template.colors.text,
    "--adm-muted": template.colors.muted,
    "--adm-border": template.colors.border,
    "--adm-accent": template.colors.accent,
    "--adm-accent-text": template.colors.accentText,
    "--adm-hero-bg": template.colors.heroBg,
    "--adm-hero-text": template.colors.heroText,
    "--adm-heading-font": template.typography.headingFont,
    "--adm-body-font":
      '"Inter", "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
    "--adm-radius": clampRadius(template.radius, 14),
    "--adm-radius-sm": clampRadius(template.radius, 10),
    "--adm-radius-lg": clampRadius(template.radius, 18),
    "--adm-shadow": dark
      ? "0 12px 32px rgba(0, 0, 0, 0.45)"
      : "0 8px 28px -12px rgba(17, 24, 39, 0.12)",
    "--adm-ok-bg": dark ? "rgba(18, 183, 106, 0.16)" : "#ecfdf3",
    "--adm-ok-text": dark ? "#6ce9a6" : "#067647",
    "--adm-warn-bg": dark ? "rgba(245, 158, 11, 0.16)" : "#fffbeb",
    "--adm-warn-text": dark ? "#fcd34d" : "#92400e",
    "--adm-danger-bg": dark ? "rgba(239, 68, 68, 0.16)" : "#fef2f2",
    "--adm-danger-text": dark ? "#fca5a5" : "#b42318",
  } as CSSProperties;
}

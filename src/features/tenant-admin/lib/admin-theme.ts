import type { CSSProperties } from "react";
import type { TemplateConfig } from "@/types/template";

/** Parses a #RRGGBB hex string into RGB channels (0..255). */
function parseHex(hex: string): [number, number, number] | null {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return Number.isNaN(r + g + b) ? null : [r, g, b];
  }
  if (clean.length !== 6) return null;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return Number.isNaN(r + g + b) ? null : [r, g, b];
}

/** Parses a #RRGGBB hex string into relative luminance (0..1). */
export function isDarkColor(hex: string): boolean {
  const rgb = parseHex(hex);
  if (!rgb) return false;
  const [r, g, b] = rgb.map((c) => c / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.45;
}

function rgba(hex: string, alpha: number, fallback: string): string {
  const rgb = parseHex(hex);
  if (!rgb) return fallback;
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

/**
 * Clamps extreme template radii (e.g. 22px) so form inputs, rows, and cards
 * remain sharp and disciplined while preserving each theme's personality.
 */
function clampRadius(raw: string, maxPx: number, minPx = 4): string {
  const parsed = Number.parseFloat(raw);
  if (Number.isNaN(parsed)) return `${Math.min(8, maxPx)}px`;
  return `${Math.min(Math.max(parsed, minPx), maxPx)}px`;
}

/**
 * Maps a TemplateConfig into restrained 60-30-10 `--adm-*` workspace tokens.
 * - 60% neutral surface/bg
 * - 30% hairline borders & muted UI chrome
 * - 10% subtle accent tints + ONE bold CTA per screen
 *
 * Workspace UI uses a crisp sans-serif (`Inter` / system) with tabular numerals.
 * `--adm-brand-font` is reserved strictly for the business wordmark.
 */
export function buildAdminThemeVars(
  template: TemplateConfig,
  fontStackOverride?: string
): CSSProperties {
  const dark = isDarkColor(template.colors.bg);
  const accentIsLight = !isDarkColor(template.colors.accent);
  // Ensure accent text on soft backgrounds never loses legibility
  const accentInk =
    dark && !accentIsLight
      ? template.colors.text
      : !dark && accentIsLight
        ? template.colors.text
        : template.colors.accent;
  const uiFont =
    fontStackOverride ??
    '"Inter", "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif';

  return {
    "--adm-bg": template.colors.bg,
    "--adm-surface": template.colors.surface,
    "--adm-surface-alt": template.colors.surfaceAlt,
    "--adm-surface-hover": dark
      ? "rgba(255, 255, 255, 0.04)"
      : "rgba(17, 24, 39, 0.03)",
    "--adm-header-bg": rgba(
      template.colors.surface,
      dark ? 0.86 : 0.9,
      template.colors.surface
    ),
    "--adm-text": template.colors.text,
    "--adm-muted": template.colors.muted,
    "--adm-border": template.colors.border,
    "--adm-border-subtle": dark
      ? "rgba(255, 255, 255, 0.07)"
      : "rgba(17, 24, 39, 0.07)",
    "--adm-accent": template.colors.accent,
    "--adm-accent-text": template.colors.accentText,
    "--adm-accent-ink": accentInk,
    "--adm-accent-soft": rgba(
      template.colors.accent,
      dark ? 0.13 : 0.1,
      template.colors.surfaceAlt
    ),
    "--adm-accent-border": rgba(
      template.colors.accent,
      dark ? 0.34 : 0.28,
      template.colors.border
    ),
    "--adm-hero-bg": template.colors.heroBg,
    "--adm-hero-text": template.colors.heroText,
    "--adm-brand-font": template.typography.headingFont,
    "--adm-heading-font": uiFont,
    "--adm-body-font": uiFont,
    "--adm-radius": clampRadius(template.radius, 10),
    "--adm-radius-sm": clampRadius(template.radius, 8),
    "--adm-radius-lg": clampRadius(template.radius, 12),
    "--adm-shadow-xs": dark
      ? "0 1px 2px rgba(0, 0, 0, 0.32)"
      : "0 1px 2px rgba(17, 24, 39, 0.04)",
    "--adm-shadow": dark
      ? "0 16px 40px rgba(0, 0, 0, 0.55)"
      : "0 14px 36px -14px rgba(17, 24, 39, 0.16)",
    "--adm-ok-bg": dark ? "rgba(18, 183, 106, 0.14)" : "#ecfdf3",
    "--adm-ok-text": dark ? "#6ce9a6" : "#067647",
    "--adm-warn-bg": dark ? "rgba(245, 158, 11, 0.14)" : "#fffbeb",
    "--adm-warn-text": dark ? "#fcd34d" : "#92400e",
    "--adm-danger-bg": dark ? "rgba(239, 68, 68, 0.14)" : "#fef2f2",
    "--adm-danger-text": dark ? "#fca5a5" : "#b42318",
  } as CSSProperties;
}

import { getLocaleOption, type AdminLocale } from "./types";

const loadedFonts = new Set<string>();

/**
 * Lazily injects the Google Font stylesheet for Indic scripts only when a
 * tenant actually selects that language. English incurs zero extra network cost.
 */
export function ensureLocaleFontLoaded(locale: AdminLocale): void {
  if (typeof document === "undefined") return;
  const opt = getLocaleOption(locale);
  if (!opt.googleFontFamily || loadedFonts.has(opt.googleFontFamily)) return;

  loadedFonts.add(opt.googleFontFamily);
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${opt.googleFontFamily}&display=swap`;
  link.dataset.adminLocaleFont = locale;
  document.head.appendChild(link);
}

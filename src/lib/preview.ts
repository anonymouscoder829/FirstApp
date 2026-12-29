import type { BusinessCategory } from "@/types/template";

/** Stable identifier used in URLs, booking handoff, and share links. */
export function getThemeKey(category: BusinessCategory, slug: string): string {
  return `${category}/${slug}`;
}

/**
 * Resolves the live preview URL for a theme.
 * Swap the implementation here once real demo subdomains (e.g. demo-*.abc.com) go live.
 */
export function getThemePreviewPath(
  category: BusinessCategory,
  slug: string,
  options?: { embed?: boolean }
): string {
  const basePath = `/preview/${category}/${slug}`;
  return options?.embed ? `${basePath}?embed=1` : basePath;
}

/** Returns the landing-page URL that pre-selects a theme in the Book a Demo form. */
export function getBookThemeHref(
  category: BusinessCategory,
  slug: string
): string {
  const params = new URLSearchParams({
    businessType: category,
    theme: getThemeKey(category, slug),
  });
  return `/?${params.toString()}#book-a-demo`;
}

/** Returns the landing-page deep link that opens a specific theme preview modal. */
export function getThemeSharePath(
  category: BusinessCategory,
  slug: string
): string {
  const params = new URLSearchParams({
    theme: getThemeKey(category, slug),
  });
  return `/?${params.toString()}#themes`;
}

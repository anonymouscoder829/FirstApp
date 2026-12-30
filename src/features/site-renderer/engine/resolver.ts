import type {
  ResolvedSectionConfig,
  SectionPlugin,
  SectionRenderContext,
} from "./types";

export interface ResolvedRenderableSection {
  plugin: SectionPlugin;
  config: ResolvedSectionConfig;
}

/**
 * Pure 4-gate deterministic section resolver (single source of truth for both
 * live tenant sites `<slug>.elite.com` and `/preview/[category]/[slug]`):
 *
 *   1. Plugin exists in registry & section_definitions.is_active === true
 *   2. business_type_sections.enabled === true   (Superadmin BT control)
 *   3. requiredFeatureKey === null OR effectiveFeatures[key] === true (Plan/Override)
 *   4. plugin.required === true OR (tenant_sections.enabled ?? defaultEnabled) === true
 *   5. plugin.hasContent(ctx) === true OR plugin.showWhenEmpty === true
 */
export function resolveRenderableSections(
  plugins: Map<string, SectionPlugin>,
  ctx: Omit<SectionRenderContext, "navLinks">
): ResolvedRenderableSection[] {
  const {
    sectionDefinitions,
    businessTypeSections,
    tenantSections,
    effectiveFeatures,
  } = ctx.storefront;

  const defByKey = new Map(sectionDefinitions.map((d) => [d.key, d]));
  const btByKey = new Map(businessTypeSections.map((b) => [b.sectionKey, b]));
  const tenantByKey = new Map(tenantSections.map((t) => [t.sectionKey, t]));

  const top: ResolvedRenderableSection[] = [];
  const middle: ResolvedRenderableSection[] = [];
  const bottom: ResolvedRenderableSection[] = [];

  for (const [key, plugin] of plugins) {
    const def = defByKey.get(key);
    // Gate 1: definition must exist & be globally active
    if (def && !def.isActive) continue;

    // Gate 2: Superadmin Business Type section matrix
    const btRow = btByKey.get(key);
    if (btByKey.size > 0 && (!btRow || !btRow.enabled)) continue;

    // Gate 3: Layer-B commercial plan feature flag
    const reqFeature = def?.requiredFeatureKey ?? plugin.requiredFeatureKey ?? null;
    if (reqFeature && !effectiveFeatures[reqFeature]) continue;

    // Gate 4: Tenant owner toggle (required sections cannot be disabled)
    const tenantRow = tenantByKey.get(key);
    const isRequired = Boolean(def?.isRequired || plugin.required);
    const defaultEnabled = btRow?.defaultEnabled ?? true;
    const isEnabledByTenant = isRequired
      ? true
      : tenantRow
        ? tenantRow.enabled
        : defaultEnabled;
    if (!isEnabledByTenant) continue;

    // Gate 5: Content presence check (skip empty optional sections cleanly)
    const probeCtx: SectionRenderContext = { ...ctx, navLinks: [] };
    if (!plugin.showWhenEmpty && !plugin.hasContent(probeCtx)) continue;

    const position =
      tenantRow?.position ?? btRow?.defaultPosition ?? def?.defaultPosition ?? 50;
    const label =
      tenantRow?.title ||
      btRow?.labelOverride ||
      def?.name ||
      key;
    const description =
      tenantRow?.description ||
      btRow?.descriptionOverride ||
      def?.description ||
      "";

    const entry: ResolvedRenderableSection = {
      plugin,
      config: {
        key,
        label,
        description,
        position,
        settings: {
          ...(btRow?.defaultSettings ?? {}),
          ...(tenantRow?.settings ?? {}),
        },
      },
    };

    const lock = def?.positionLock ?? plugin.positionLock ?? null;
    if (lock === "top") top.push(entry);
    else if (lock === "bottom") bottom.push(entry);
    else middle.push(entry);
  }

  top.sort((a, b) => a.config.position - b.config.position);
  middle.sort((a, b) => a.config.position - b.config.position);
  bottom.sort((a, b) => a.config.position - b.config.position);

  return [...top, ...middle, ...bottom];
}

export function buildNavLinksFromResolved(
  resolved: ResolvedRenderableSection[]
): Array<{ label: string; href: string }> {
  return resolved
    .filter((entry) => entry.plugin.showInNav && entry.plugin.anchorId)
    .slice(0, 5)
    .map((entry) => ({
      label: entry.plugin.navLabel || entry.config.label,
      href: `#${entry.plugin.anchorId}`,
    }));
}

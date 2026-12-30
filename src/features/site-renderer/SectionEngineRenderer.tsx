import { buildThemeVars } from "@/lib/theme";
import type { PublicStorefrontData } from "@/server/db/contract";
import type { BusinessCategory, TemplateConfig } from "@/types/template";
import { BUSINESS_COPY, buildBrandIdentity } from "./engine/business-copy";
import { sectionPluginRegistry } from "./engine/registry";
import {
  buildNavLinksFromResolved,
  resolveRenderableSections,
} from "./engine/resolver";
import { SectionErrorBoundary } from "./engine/SectionErrorBoundary";
import type { SectionRenderContext } from "./engine/types";
import { FloatingActions } from "./plugins/chrome/FloatingActions";

interface SectionEngineRendererProps {
  template: TemplateConfig;
  storefront: PublicStorefrontData;
  isPreview?: boolean;
}

/**
 * Plugin-based Shared Section Engine renderer.
 * Used identically by live tenant sites (`<slug>.elite.com`) and live theme
 * previews (`/preview/[category]/[slug]`) for 100% demo-to-product parity.
 */
export function SectionEngineRenderer({
  template,
  storefront,
  isPreview = false,
}: SectionEngineRendererProps) {
  const category = (
    storefront.tenant.businessType === "gym" ||
    storefront.tenant.businessType === "salon"
      ? storefront.tenant.businessType
      : "bakery"
  ) as BusinessCategory;

  const baseCtx: Omit<SectionRenderContext, "navLinks"> = {
    storefront,
    template,
    category,
    copy: BUSINESS_COPY[category],
    brand: buildBrandIdentity(storefront),
    isPreview,
  };

  const resolved = resolveRenderableSections(sectionPluginRegistry, baseCtx);
  const fullCtx: SectionRenderContext = {
    ...baseCtx,
    navLinks: buildNavLinksFromResolved(resolved),
  };

  return (
    <div
      style={buildThemeVars(template)}
      className="min-h-screen scroll-smooth bg-[var(--tpl-bg)] leading-[1.6] text-[var(--tpl-text)] [font-family:var(--tpl-body-font)]"
    >
      {resolved.map(({ plugin, config }) => {
        const SectionComponent = plugin.Component;
        return (
          <SectionErrorBoundary key={plugin.key} sectionKey={plugin.key}>
            <SectionComponent ctx={fullCtx} config={config} />
          </SectionErrorBoundary>
        );
      })}

      <FloatingActions ctx={fullCtx} />
    </div>
  );
}

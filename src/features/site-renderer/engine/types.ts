import type { ComponentType } from "react";
import type { PublicStorefrontData } from "@/server/db/contract";
import type { BusinessCategory, TemplateConfig } from "@/types/template";

export interface SectionCopyConfig {
  primaryCta: string;
  requestTitle: string;
  requestSubtitle: string;
  catalogueHeading: string;
  catalogueSubheading: string;
  highlightsHeading: string;
  scheduleHeading: string;
  teamHeading: string;
  quickInfoNote: string;
  extraRequestFields: Array<{
    key: string;
    label: string;
    type: "text" | "date" | "select";
    placeholder?: string;
    options?: string[];
  }>;
}

export interface BrandIdentity {
  businessName: string;
  logoText: string;
  headerLogoUrl: string | null;
  primaryLogoUrl: string | null;
  faviconUrl: string | null;
  address: string;
  primaryPhone: string;
  secondaryPhone: string;
  email: string;
  whatsappNumber: string;
  hours: string;
  orderCutoffNote: string;
  mapUrl: string | null;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
  };
}

export interface SectionRenderContext {
  storefront: PublicStorefrontData;
  template: TemplateConfig;
  category: BusinessCategory;
  copy: SectionCopyConfig;
  brand: BrandIdentity;
  isPreview: boolean;
  /** Nav links dynamically generated from active resolved sections. */
  navLinks: Array<{ label: string; href: string }>;
}

export interface ResolvedSectionConfig {
  key: string;
  label: string;
  description: string;
  position: number;
  settings: Record<string, unknown>;
}

export interface SectionComponentProps {
  ctx: SectionRenderContext;
  config: ResolvedSectionConfig;
}

export interface SectionPlugin {
  /** Must match public.section_definitions.key */
  key: string;
  scope: "core" | "niche";
  /** Optional Layer-B plan gate (e.g. 'google_reviews') */
  requiredFeatureKey?: string | null;
  /** Structural anchors that tenants cannot disable */
  required?: boolean;
  /** Fixed top/bottom slot lock */
  positionLock?: "top" | "bottom";
  /** Keep visible even before the tenant adds rows */
  showWhenEmpty?: boolean;
  /** Anchor id used for single-page smooth navigation */
  anchorId?: string;
  /** Short navigation label override */
  navLabel?: string;
  /** Include this section in header navigation when active */
  showInNav?: boolean;
  /** Pure check determining whether this section has displayable content */
  hasContent: (ctx: SectionRenderContext) => boolean;
  Component: ComponentType<SectionComponentProps>;
}

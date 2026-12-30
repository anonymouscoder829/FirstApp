import type { BusinessCategory } from "@/types/template";

export type TenantPlanTier = "normal" | "pro" | "super";

export type TenantAdminTab =
  | "dashboard"
  | "requests"
  | "highlights"
  | "catalogue"
  | "schedule"
  | "slideshow"
  | "gallery"
  | "sections"
  | "team"
  | "reviews"
  | "about"
  | "contact"
  | "logo"
  | "billing";

export type RequestStatus = "new" | "replied" | "done" | "archived";

export interface TenantRequestItem {
  id: string;
  customerName: string;
  phone: string;
  typeLabel: string;
  summary: string;
  details: Record<string, string>;
  status: RequestStatus;
  internalNote?: string;
  createdAt: string;
}

export interface TenantHighlightItem {
  id: string;
  title: string;
  body: string;
  priceTag?: string;
  imageUrl?: string | null;
  activeFrom: string;
  activeTo: string;
  enabled: boolean;
}

export interface TenantCatalogueItem {
  id: string;
  name: string;
  category: string;
  price: string;
  description: string;
  badge?: string;
  imageUrl?: string | null;
  available: boolean;
  /** Generic niche attributes stored in DB (e.g. weight, cycle, duration, unit, freshnessTag). */
  attributes?: Record<string, string>;
  /** Legacy convenience fields retained for compatibility. */
  weight?: string;
  dietaryTag?: string;
  cycle?: string;
  duration?: string;
}

export interface TenantSlideItem {
  id: string;
  title: string;
  subtitle?: string;
  eyebrow: string;
  ctaLabel: string;
  gradient: string;
  imageUrl: string | null;
  enabled: boolean;
}

export interface TenantGalleryPhoto {
  id: string;
  title: string;
  category: string;
  tint: string;
  imageUrl: string | null;
}

export interface TenantVideoItem {
  id: string;
  title: string;
  url: string;
}

export interface TenantSectionConfig {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
}

export interface TenantScheduleRow {
  id: string;
  dayOrLabel: string;
  timeRange: string;
  detail: string;
}

export interface TenantTeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  photoUrl?: string | null;
  visible: boolean;
}

export interface TenantReviewItem {
  id: string;
  author: string;
  rating: number;
  comment: string;
  dateLabel: string;
  visible: boolean;
}

export interface TenantAboutBlock {
  id: string;
  type: "heading" | "text" | "image" | "video";
  content: string;
  mediaUrl?: string | null;
}

export interface TenantFaqRow {
  id: string;
  question: string;
  answer: string;
}

export interface TenantBranch {
  id: string;
  name: string;
  address: string;
  phone: string;
  secondaryPhone?: string;
  email?: string;
  whatsappNumber?: string;
  hours: string;
  orderCutoffNote?: string;
  mapUrl?: string | null;
  socialLinks?: Record<string, string>;
  isPrimary?: boolean;
}

export interface SectionDefinitionMeta {
  key: string;
  name: string;
  description: string;
  scope: "core" | "niche";
  requiredFeatureKey: string | null;
  isRequired: boolean;
  isReorderable: boolean;
  positionLock: "top" | "bottom" | null;
  defaultPosition: number;
  isActive: boolean;
}

export interface BusinessTypeSectionMeta {
  businessTypeKey: string;
  sectionKey: string;
  enabled: boolean;
  defaultEnabled: boolean;
  defaultPosition: number;
  labelOverride: string | null;
  descriptionOverride: string | null;
}

export interface TenantWorkspaceData {
  id: string;
  businessName: string;
  ownerName: string;
  email: string;
  subdomain: string;
  businessType: BusinessCategory;
  themeSlug: string;
  planTier: TenantPlanTier;
  status: "active" | "trial" | "inactive";
  adminLocale?: "en" | "ta" | "hi" | "kn" | "ml" | "te";
  adminTourCompletedAt?: string | null;
  expiresOn: string;
  lastPaymentLabel: string;
  mustChangePassword: boolean;
  isImpersonating?: boolean;
  slideshowIntervalSec: number;
  announcement: string;
  announcementEnabled: boolean;
  logoText: string;
  primaryLogoUrl: string | null;
  headerLogoUrl: string | null;
  faviconUrl: string | null;
  googlePlaceId: string;
  googleConnected: boolean;
  seoDescription: string;
  primaryBranchId: string | null;
  effectiveFeatures: Record<string, boolean>;
  storageUsedBytes: number;
  storageLimitMb: number;
  sectionDefinitions: SectionDefinitionMeta[];
  businessTypeSections: BusinessTypeSectionMeta[];
  contact: {
    address: string;
    primaryPhone: string;
    secondaryPhone: string;
    email: string;
    whatsappNumber: string;
    facebook: string;
    instagram: string;
    youtube: string;
    orderCutoffNote: string;
  };
  branches: TenantBranch[];
  sections: TenantSectionConfig[];
  desktopSlides: TenantSlideItem[];
  mobileSlides: TenantSlideItem[];
  catalogue: TenantCatalogueItem[];
  highlights: TenantHighlightItem[];
  requests: TenantRequestItem[];
  schedule: TenantScheduleRow[];
  team: TenantTeamMember[];
  photos: TenantGalleryPhoto[];
  videos: TenantVideoItem[];
  reviews: TenantReviewItem[];
  aboutBlocks: TenantAboutBlock[];
  faqs: TenantFaqRow[];
}

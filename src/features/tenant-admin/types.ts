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

export type RequestStatus = "new" | "replied" | "done";

export interface TenantRequestItem {
  id: string;
  customerName: string;
  phone: string;
  typeLabel: string;
  summary: string;
  details: Record<string, string>;
  status: RequestStatus;
  createdAt: string;
}

export interface TenantHighlightItem {
  id: string;
  title: string;
  body: string;
  priceTag?: string;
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
  available: boolean;
  /** Bakery: weight options (e.g. 500g, 1kg). */
  weight?: string;
  /** Bakery: Veg / Eggless tags. */
  dietaryTag?: "Veg" | "Eggless" | "Contains egg";
  /** Gym: billing cycle (e.g. Monthly, Quarterly). */
  cycle?: string;
  /** Salon: duration (e.g. 45 min). */
  duration?: string;
}

export interface TenantSlideItem {
  id: string;
  title: string;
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
  type: "heading" | "text" | "video";
  content: string;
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
  hours: string;
}

export interface TenantWorkspaceData {
  id: string;
  businessName: string;
  ownerName: string;
  email: string;
  password: string; // Temporary demo login only
  subdomain: string;
  businessType: BusinessCategory;
  themeSlug: string;
  planTier: TenantPlanTier;
  status: "active" | "trial";
  expiresOn: string;
  lastPaymentLabel: string;
  mustChangePassword: boolean;
  slideshowIntervalSec: number;
  announcement: string;
  announcementEnabled: boolean;
  logoText: string;
  primaryLogoUrl: string | null;
  headerLogoUrl: string | null;
  faviconUrl: string | null;
  googlePlaceId: string;
  googleConnected: boolean;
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

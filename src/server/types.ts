import type {
  AdminRole,
  AuditLogEntry,
  FeatureFlag,
  PaymentMode,
  PaymentRecord,
  PlanTier,
  TenantRecord,
  TenantStatus,
  TierFeatureMatrix,
} from "@/features/superadmin/types";
import type { BusinessCategory } from "@/types/template";

export type UserRole = AdminRole | "tenant_admin";

export interface SessionProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  tenantId: string | null;
  subdomain: string | null;
  mustChangePassword: boolean;
  active: boolean;
}

export interface DemoLeadRecord {
  id: string;
  name: string;
  phone: string;
  businessName: string;
  businessTypeKey: string;
  selectedThemeKey: string | null;
  selectedPlanTier: PlanTier | null;
  status: "new" | "contacted" | "converted" | "closed";
  source: "form" | "chatbot";
  chatSummary: string;
  notes: string;
  followUpOn: string | null;
  convertedTenantId: string | null;
  handledByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface StaffMemberRecord {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AdminOverviewData {
  counts: {
    totalTenants: number;
    active: number;
    trial: number;
    inactive: number;
    expiringSoon: number;
    flagged: number;
    newLeads: number;
  };
  revenueThisMonthInr: number;
  recentAudit: AuditLogEntry[];
}

export interface TenantDetailData {
  tenant: TenantRecord;
  payments: PaymentRecord[];
  auditLog: AuditLogEntry[];
  effectiveFeatures: Record<string, boolean>;
  modules: Array<{ moduleKey: string; enabled: boolean; config: Record<string, unknown> }>;
}

export interface CreateTenantResult {
  tenant: TenantRecord;
  credentials: {
    email: string;
    temporaryPassword: string;
    domain: string;
    websiteUrl: string;
    adminUrl: string;
  };
}

export interface PlatformCatalogData {
  businessTypes: Array<{
    id: string;
    key: BusinessCategory | string;
    name: string;
    description: string;
    primaryCta: string;
    labels: Record<string, string>;
    defaultSectionOrder: string[];
  }>;
  planTiers: Array<{
    key: PlanTier;
    name: string;
    tagline: string;
    rank: number;
    defaultStorageLimitMb: number;
    badge: string | null;
    isFeatured: boolean;
  }>;
  themes: Array<{
    id: string;
    businessTypeKey: string;
    slug: string;
    name: string;
    description: string;
    summary: string;
    layout: Record<string, unknown>;
    typography: Record<string, unknown>;
    colors: Record<string, unknown>;
    radius: string;
  }>;
  features: FeatureFlag[];
  tierFeatures: TierFeatureMatrix;
}

export type TenantContentTable =
  | "slides"
  | "catalogue_items"
  | "highlights"
  | "schedule_entries"
  | "team_members"
  | "gallery_items"
  | "about_blocks"
  | "faqs"
  | "branches"
  | "reviews"
  | "requests";

export interface TenantListFilters {
  status?: TenantStatus;
  businessType?: BusinessCategory;
  planTier?: PlanTier;
  q?: string;
  includeDemo?: boolean;
  page: number;
  pageSize: number;
}

export interface AuditListFilters {
  tenantId?: string;
  actorRole?: AdminRole;
  q?: string;
  page: number;
  pageSize: number;
}

export interface PaymentListFilters {
  tenantId?: string;
  mode?: PaymentMode;
  from?: string;
  to?: string;
}

export interface SectionDefinitionRecord {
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

export interface BusinessTypeSectionRecord {
  businessTypeKey: string;
  sectionKey: string;
  enabled: boolean;
  defaultEnabled: boolean;
  defaultPosition: number;
  labelOverride: string | null;
  descriptionOverride: string | null;
  defaultSettings: Record<string, unknown>;
}

export interface SectionCatalogMatrixData {
  businessTypes: Array<{ id: string; key: string; name: string }>;
  definitions: SectionDefinitionRecord[];
  mappings: BusinessTypeSectionRecord[];
}

export interface AuditEntryInput {
  actorId: string | null;
  actorName: string;
  actorRole: string;
  tenantId: string | null;
  tenantLabel: string;
  action: string;
  metadata?: Record<string, unknown>;
}

import type {
  AdminRole,
  AuditLogEntry,
  PaymentRecord,
  PlanTier,
  TenantRecord,
  TierFeatureMatrix,
} from "@/features/superadmin/types";
import type {
  TenantAboutBlock,
  TenantBranch,
  TenantCatalogueItem,
  TenantFaqRow,
  TenantGalleryPhoto,
  TenantHighlightItem,
  TenantRequestItem,
  TenantReviewItem,
  TenantScheduleRow,
  TenantSectionConfig,
  TenantSlideItem,
  TenantTeamMember,
  TenantVideoItem,
  TenantWorkspaceData,
} from "@/features/tenant-admin/types";
import type {
  CreateTenantPayload,
  RecordPaymentPayload,
  UpdateLeadPayload,
  UpdateStaffPayload,
  UpdateTenantPayload,
} from "@/lib/api/schemas/admin";
import type {
  CreateCustomerRequestInput,
  CreateDemoLeadInput,
} from "@/lib/api/schemas/public";
import type {
  AdminOverviewData,
  AuditEntryInput,
  AuditListFilters,
  BusinessTypeSectionRecord,
  CreateTenantResult,
  DemoLeadRecord,
  PaymentListFilters,
  PlatformCatalogData,
  SectionCatalogMatrixData,
  SectionDefinitionRecord,
  SessionProfile,
  StaffMemberRecord,
  TenantDetailData,
  TenantListFilters,
} from "@/server/types";

export interface PublicStorefrontSectionRow {
  sectionKey: string;
  title: string;
  description: string;
  position: number;
  enabled: boolean;
  settings: Record<string, unknown>;
}

export interface PublicStorefrontData {
  tenant: {
    id: string;
    subdomain: string;
    businessName: string;
    businessType: string;
    themeSlug: string;
    status: "trial" | "active";
    announcement: string;
    announcementEnabled: boolean;
    slideshowIntervalSec: number;
    logoText: string;
    primaryLogoUrl: string | null;
    headerLogoUrl: string | null;
    faviconUrl: string | null;
    seo: Record<string, unknown>;
  };
  theme: {
    id: string;
    slug: string;
    name: string;
    layout: Record<string, unknown>;
    typography: Record<string, unknown>;
    colors: Record<string, unknown>;
    radius: string;
  };
  effectiveFeatures: Record<string, boolean>;
  sectionDefinitions: SectionDefinitionRecord[];
  businessTypeSections: BusinessTypeSectionRecord[];
  tenantSections: PublicStorefrontSectionRow[];
  sections: TenantSectionConfig[];
  slides: Array<TenantSlideItem & { device: "desktop" | "mobile"; subtitle: string }>;
  catalogue: TenantCatalogueItem[];
  highlights: TenantHighlightItem[];
  schedule: TenantScheduleRow[];
  team: Array<TenantTeamMember & { photoUrl: string | null }>;
  photos: TenantGalleryPhoto[];
  videos: TenantVideoItem[];
  aboutBlocks: Array<TenantAboutBlock & { mediaUrl: string | null }>;
  faqs: TenantFaqRow[];
  branches: Array<
    TenantBranch & {
      secondaryPhone: string;
      email: string;
      whatsappNumber: string;
      orderCutoffNote: string;
      mapUrl: string | null;
      socialLinks: Record<string, string>;
      isPrimary: boolean;
    }
  >;
  reviews: TenantReviewItem[];
}

export interface TenantBranchFull extends TenantBranch {
  secondaryPhone: string;
  email: string;
  whatsappNumber: string;
  orderCutoffNote: string;
  mapUrl: string | null;
  socialLinks: Record<string, string>;
  isPrimary: boolean;
}

export interface TenantWorkspaceResponse extends Omit<TenantWorkspaceData, "password" | "branches"> {
  branches: TenantBranchFull[];
  primaryBranchId: string | null;
  seoDescription: string;
  sectionDefinitions: SectionDefinitionRecord[];
  businessTypeSections: BusinessTypeSectionRecord[];
  effectiveFeatures: Record<string, boolean>;
  storageUsedBytes: number;
  storageLimitMb: number;
}

export interface UploadedMediaResult {
  path: string;
  publicUrl: string;
  sizeBytes: number;
  storageUsedBytes: number;
}

/**
 * Provider-agnostic backend contract.
 * Today backed by Supabase (src/server/db/supabase/adapter.ts).
 * To migrate to Hostinger (MySQL/Postgres + local/S3 storage), implement this
 * interface in a new adapter and switch `DATA_PROVIDER` in src/lib/env.ts.
 */
export interface BackendAdapter {
  // --- Auth ---
  signInWithPassword(email: string, password: string): Promise<SessionProfile>;
  signOut(): Promise<void>;
  updateOwnPassword(userId: string, newPassword: string): Promise<void>;
  recordLoginTimestamp(userId: string): Promise<void>;

  // --- Public & Catalog ---
  getPlatformCatalog(): Promise<PlatformCatalogData>;
  createDemoLead(input: CreateDemoLeadInput): Promise<DemoLeadRecord>;
  recordChatTurn(input: {
    sessionId?: string | null;
    visitorKey: string;
    sourcePath: string;
    userAgentSummary: string;
    userMessage: string;
    assistantMessage: string;
    intentKey: string;
    wasFallback: boolean;
    metadata?: Record<string, unknown>;
  }): Promise<{ sessionId: string }>;
  getPublicStorefrontBySubdomain(subdomain: string): Promise<PublicStorefrontData>;
  createCustomerRequest(
    subdomain: string,
    input: CreateCustomerRequestInput
  ): Promise<{ id: string; status: string; createdAt: string }>;

  // --- Audit ---
  writeAuditLog(entry: AuditEntryInput): Promise<AuditLogEntry>;

  // --- Superadmin ---
  getAdminOverview(): Promise<AdminOverviewData>;
  checkSubdomainAvailability(slug: string): Promise<{
    slug: string;
    status: "invalid" | "reserved" | "taken" | "available";
    message: string;
  }>;
  listTenants(
    filters: TenantListFilters
  ): Promise<{ items: TenantRecord[]; total: number }>;
  getTenantDetail(tenantId: string): Promise<TenantDetailData>;
  resolveTenantIdBySubdomain(subdomain: string): Promise<string | null>;
  createTenant(
    actor: SessionProfile,
    input: CreateTenantPayload
  ): Promise<CreateTenantResult>;
  updateTenant(
    actor: SessionProfile,
    tenantId: string,
    input: UpdateTenantPayload
  ): Promise<TenantRecord>;
  deleteTenant(actor: SessionProfile, tenantId: string): Promise<void>;
  setTenantFeatureOverride(
    actor: SessionProfile,
    tenantId: string,
    featureKey: string,
    enabled: boolean | null
  ): Promise<Record<string, boolean>>;
  resetTenantPassword(
    actor: SessionProfile,
    tenantId: string
  ): Promise<{ email: string; temporaryPassword: string }>;
  listPayments(filters: PaymentListFilters): Promise<PaymentRecord[]>;
  recordPayment(
    input: RecordPaymentPayload
  ): Promise<{
    payment: PaymentRecord;
    tenant: {
      id: string;
      status: string;
      trialEndsOn: string | null;
      subscriptionEndsOn: string;
    };
  }>;
  listDemoLeads(): Promise<DemoLeadRecord[]>;
  updateDemoLead(
    actor: SessionProfile,
    id: string,
    input: UpdateLeadPayload
  ): Promise<DemoLeadRecord>;
  deleteDemoLead(actor: SessionProfile, id: string): Promise<void>;
  updateTierFeature(
    actor: SessionProfile,
    planTier: PlanTier,
    featureKey: string,
    enabled: boolean
  ): Promise<TierFeatureMatrix>;
  getSectionCatalogMatrix(): Promise<SectionCatalogMatrixData>;
  upsertBusinessTypeSection(
    actor: SessionProfile,
    input: {
      businessTypeKey: string;
      sectionKey: string;
      enabled: boolean;
      defaultEnabled?: boolean;
      defaultPosition?: number;
      labelOverride?: string | null;
      descriptionOverride?: string | null;
      defaultSettings?: Record<string, unknown>;
    }
  ): Promise<SectionCatalogMatrixData>;
  reorderBusinessTypeSections(
    actor: SessionProfile,
    businessTypeKey: string,
    orderedSectionKeys: string[]
  ): Promise<SectionCatalogMatrixData>;
  listStaff(): Promise<StaffMemberRecord[]>;
  createStaff(
    actor: SessionProfile,
    input: { name: string; email: string; role: AdminRole }
  ): Promise<{ member: StaffMemberRecord; temporaryPassword: string }>;
  updateStaff(
    actor: SessionProfile,
    staffId: string,
    input: UpdateStaffPayload
  ): Promise<StaffMemberRecord>;
  listAuditLogs(
    filters: AuditListFilters
  ): Promise<{ items: AuditLogEntry[]; total: number }>;

  // --- Tenant Admin Workspace & Content ---
  getTenantWorkspace(tenantId: string): Promise<TenantWorkspaceResponse>;
  getTenantEffectiveFeatures(tenantId: string): Promise<Record<string, boolean>>;
  updateTenantSettings(
    tenantId: string,
    patch: Record<string, unknown>
  ): Promise<Record<string, unknown>>;
  replaceTenantSections(
    tenantId: string,
    sections: Array<{
      sectionKey: string;
      title: string;
      description: string;
      position: number;
      enabled: boolean;
      settings: Record<string, unknown>;
    }>
  ): Promise<TenantSectionConfig[]>;

  // Generic tenant-scoped CRUD for uniform content tables
  listContentRows(
    tenantId: string,
    table: string,
    options?: { status?: string; orderBy?: string; ascending?: boolean }
  ): Promise<Record<string, unknown>[]>;
  createContentRow(
    tenantId: string,
    table: string,
    values: Record<string, unknown>
  ): Promise<Record<string, unknown>>;
  updateContentRow(
    tenantId: string,
    table: string,
    id: string,
    patch: Record<string, unknown>
  ): Promise<Record<string, unknown>>;
  deleteContentRow(tenantId: string, table: string, id: string): Promise<void>;
  ensureCatalogueCategory(
    tenantId: string,
    categoryName: string
  ): Promise<{ id: string; name: string }>;
  countBranches(tenantId: string): Promise<number>;

  // --- Media Storage ---
  uploadTenantMedia(
    tenantId: string,
    folder: string,
    file: File
  ): Promise<UploadedMediaResult>;
  deleteTenantMedia(tenantId: string, objectPath: string): Promise<void>;
}

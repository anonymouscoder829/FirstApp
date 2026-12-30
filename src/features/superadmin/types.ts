import type { BusinessCategory } from "@/types/template";

export type AdminRole = "superuser" | "support";
export type TenantStatus = "trial" | "active" | "inactive";
export type PlanTier = "normal" | "pro" | "super";
export type PaymentMode = "UPI" | "Bank transfer" | "Cash" | "Card" | "Other";

export type SuperadminTab =
  | "overview"
  | "leads"
  | "tenants"
  | "billing"
  | "catalog"
  | "staff"
  | "audit";

export type LeadStatus = "new" | "contacted" | "converted" | "closed";

export interface DemoLead {
  id: string;
  name: string;
  phone: string;
  businessName: string;
  businessTypeKey: string;
  selectedThemeKey: string | null;
  selectedPlanTier: PlanTier | null;
  status: LeadStatus;
  source: "form" | "chatbot";
  chatSummary: string;
  notes: string;
  followUpOn: string | null;
  convertedTenantId: string | null;
  handledByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  lastLoginAt: string;
}

export interface FeatureFlag {
  key: string;
  label: string;
  description: string;
}

export type TierFeatureMatrix = Record<PlanTier, Record<string, boolean>>;

export interface TenantBilling {
  subscriptionEndsOn: string;
  lastPaymentDate: string | null;
  lastAmount: number | null;
  paymentMode: PaymentMode | null;
  notes: string;
}

export interface TenantUsage {
  storageUsedMb: number;
  storageLimitMb: number;
  enquiriesCount: number;
  lastLoginAt: string | null;
}

export interface TenantRecord {
  id: string;
  subdomain: string;
  businessName: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  businessType: BusinessCategory;
  themeSlug: string;
  planTier: PlanTier;
  status: TenantStatus;
  isDemo: boolean;
  trialEndsOn: string | null;
  createdAt: string;
  internalNotes: string;
  flaggedContent: boolean;
  /** True when the tenant admin must change their temporary password on first login. */
  mustChangePassword?: boolean;
  credentialMode?: "auto" | "manual";
  billing: TenantBilling;
  usage: TenantUsage;
  /** Per-tenant overrides layered on top of tier defaults. */
  featureOverrides: Record<string, boolean>;
}

/**
 * Payload accepted by createTenant() — intentionally shaped to mirror
 * the future backend POST /api/admin/tenants request body.
 * Note: passwords are never stored in plaintext inside TenantRecord or localStorage.
 */
export interface CreateTenantInput {
  businessName: string;
  subdomain: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  businessType: BusinessCategory;
  themeSlug: string;
  planTier: PlanTier;
  status: "trial" | "active";
  expiryDate: string;
  internalNotes: string;
  credentialMode: "auto" | "manual";
}

export interface PaymentRecord {
  id: string;
  tenantId: string;
  businessName: string;
  subdomain: string;
  amount: number;
  mode: PaymentMode;
  periodLabel: string;
  paidAt: string;
  recordedBy: string;
  notes: string;
}

export interface AuditLogEntry {
  id: string;
  actorName: string;
  actorRole: AdminRole;
  tenantId: string | null;
  tenantLabel: string;
  action: string;
  metadata: string;
  timestamp: string;
}

export interface BusinessTypeEngineMap {
  key: BusinessCategory;
  name: string;
  primaryCta: string;
  labels: {
    catalogue: string;
    highlights: string;
    requestForm: string;
    schedule: string;
    team: string;
  };
}

export interface SuperadminState {
  tenants: TenantRecord[];
  leads: DemoLead[];
  payments: PaymentRecord[];
  staff: AdminUser[];
  features: FeatureFlag[];
  businessTypes: BusinessTypeEngineMap[];
  tierFeatures: TierFeatureMatrix;
  auditLog: AuditLogEntry[];
}

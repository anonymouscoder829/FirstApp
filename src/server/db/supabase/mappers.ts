import type {
  AuditLogEntry,
  PaymentMode,
  PaymentRecord,
  PlanTier,
  TenantRecord,
  TenantStatus,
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
} from "@/features/tenant-admin/types";
import type {
  DemoLeadRecord,
  StaffMemberRecord,
} from "@/server/types";
import type { BusinessCategory } from "@/types/template";

export function formatMetadataSummary(metadata: unknown): string {
  if (!metadata) return "";
  if (typeof metadata === "string") return metadata;
  if (typeof metadata !== "object") return String(metadata);

  const obj = metadata as Record<string, unknown>;
  if (typeof obj.note === "string") return obj.note;
  if (typeof obj.reason === "string") return obj.reason;

  return Object.entries(obj)
    .filter(([, v]) => v !== null && v !== undefined && v !== "")
    .map(([k, v]) => `${k}: ${String(v)}`)
    .join(" · ");
}

export function mapAuditLogRow(row: Record<string, unknown>): AuditLogEntry {
  return {
    id: String(row.id),
    actorName: String(row.actor_name ?? "System"),
    actorRole: (row.actor_role === "superuser" ? "superuser" : "support"),
    tenantId: row.tenant_id ? String(row.tenant_id) : null,
    tenantLabel: String(row.tenant_label ?? "Platform"),
    action: String(row.action ?? ""),
    metadata: formatMetadataSummary(row.metadata),
    timestamp: String(row.created_at ?? new Date().toISOString()),
  };
}

export function mapPaymentRow(row: Record<string, unknown>): PaymentRecord {
  const tenantJoin = row.tenants as
    | { business_name?: string; subdomain?: string }
    | Array<{ business_name?: string; subdomain?: string }>
    | null;
  const tenantObj = Array.isArray(tenantJoin) ? tenantJoin[0] : tenantJoin;

  return {
    id: String(row.id),
    tenantId: String(row.tenant_id),
    businessName: String(tenantObj?.business_name ?? row.business_name ?? ""),
    subdomain: String(tenantObj?.subdomain ?? row.subdomain ?? ""),
    amount: Number(row.amount_inr ?? 0),
    mode: (String(row.payment_mode ?? "UPI") as PaymentMode),
    periodLabel: String(row.period_label ?? ""),
    paidAt: String(row.paid_at ?? ""),
    recordedBy: String(row.recorded_by_name ?? "Admin"),
    notes: String(row.notes ?? ""),
  };
}

export function mapDemoLeadRow(row: Record<string, unknown>): DemoLeadRecord {
  return {
    id: String(row.id),
    name: String(row.name ?? ""),
    phone: String(row.phone ?? ""),
    businessName: String(row.business_name ?? ""),
    businessTypeKey: String(row.business_type_key ?? "bakery"),
    selectedThemeKey: row.selected_theme_key ? String(row.selected_theme_key) : null,
    selectedPlanTier: row.selected_plan_tier
      ? (String(row.selected_plan_tier) as PlanTier)
      : null,
    status: String(row.status ?? "new") as DemoLeadRecord["status"],
    source: row.source === "chatbot" ? "chatbot" : "form",
    chatSummary: String(row.chat_summary ?? ""),
    notes: String(row.notes ?? ""),
    followUpOn: row.follow_up_on ? String(row.follow_up_on) : null,
    convertedTenantId: row.converted_tenant_id
      ? String(row.converted_tenant_id)
      : null,
    handledByName: String(row.handled_by_name ?? ""),
    createdAt: String(row.created_at ?? ""),
    updatedAt: String(row.updated_at ?? ""),
  };
}

export function mapStaffRow(row: Record<string, unknown>): StaffMemberRecord {
  return {
    id: String(row.id),
    name: String(row.full_name ?? ""),
    email: String(row.email ?? ""),
    role: row.role === "superuser" ? "superuser" : "support",
    active: Boolean(row.active),
    lastLoginAt: row.last_login_at ? String(row.last_login_at) : null,
    createdAt: String(row.created_at ?? ""),
  };
}

export function mapTenantRow(
  row: Record<string, unknown>,
  extras?: {
    featureOverrides?: Record<string, boolean>;
    lastPayment?: PaymentRecord | null;
    enquiriesCount?: number;
    lastLoginAt?: string | null;
    mustChangePassword?: boolean;
  }
): TenantRecord {
  const btJoin = row.business_types as { key?: string } | Array<{ key?: string }> | null;
  const btObj = Array.isArray(btJoin) ? btJoin[0] : btJoin;
  const thJoin = row.themes as { slug?: string } | Array<{ slug?: string }> | null;
  const thObj = Array.isArray(thJoin) ? thJoin[0] : thJoin;

  const storageBytes = Number(row.storage_used_bytes ?? 0);
  const storageUsedMb = Number((storageBytes / (1024 * 1024)).toFixed(2));

  return {
    id: String(row.id),
    subdomain: String(row.subdomain ?? ""),
    businessName: String(row.business_name ?? ""),
    ownerName: String(row.owner_name ?? ""),
    ownerEmail: String(row.owner_email ?? ""),
    ownerPhone: String(row.owner_phone ?? ""),
    businessType: (String(btObj?.key ?? "bakery") as BusinessCategory),
    themeSlug: String(thObj?.slug ?? ""),
    planTier: String(row.plan_tier ?? "normal") as PlanTier,
    status: String(row.status ?? "trial") as TenantStatus,
    isDemo: Boolean(row.is_demo),
    trialEndsOn: row.trial_ends_on ? String(row.trial_ends_on) : null,
    createdAt: String(row.created_at ?? "").slice(0, 10),
    internalNotes: String(row.internal_notes ?? ""),
    flaggedContent: Boolean(row.flagged_content),
    mustChangePassword: extras?.mustChangePassword,
    billing: {
      subscriptionEndsOn: String(row.subscription_ends_on ?? ""),
      lastPaymentDate: extras?.lastPayment?.paidAt ?? null,
      lastAmount: extras?.lastPayment?.amount ?? null,
      paymentMode: extras?.lastPayment?.mode ?? null,
      notes: extras?.lastPayment?.notes ?? "",
    },
    usage: {
      storageUsedMb,
      storageLimitMb: Number(row.storage_limit_mb ?? 250),
      enquiriesCount: extras?.enquiriesCount ?? 0,
      lastLoginAt: extras?.lastLoginAt ?? null,
    },
    featureOverrides: extras?.featureOverrides ?? {},
  };
}

export function mapSectionRow(row: Record<string, unknown>): TenantSectionConfig {
  return {
    id: String(row.section_key ?? row.id),
    title: String(row.title ?? ""),
    description: String(row.description ?? ""),
    enabled: Boolean(row.enabled),
  };
}

export function mapSlideRow(
  row: Record<string, unknown>
): TenantSlideItem & { device: "desktop" | "mobile"; subtitle: string } {
  return {
    id: String(row.id),
    device: row.device === "mobile" ? "mobile" : "desktop",
    eyebrow: String(row.eyebrow ?? ""),
    title: String(row.title ?? ""),
    subtitle: String(row.subtitle ?? ""),
    ctaLabel: String(row.cta_label ?? "Explore"),
    gradient: String(row.gradient ?? ""),
    imageUrl: row.image_url ? String(row.image_url) : null,
    enabled: Boolean(row.enabled),
  };
}

export function mapCatalogueItemRow(row: Record<string, unknown>): TenantCatalogueItem {
  const attrs = (row.attributes ?? {}) as Record<string, unknown>;
  const dietary = attrs.dietaryTag;
  return {
    id: String(row.id),
    name: String(row.name ?? ""),
    category: String(row.category_name ?? "General"),
    price: String(row.price_display ?? ""),
    description: String(row.description ?? ""),
    badge: row.badge ? String(row.badge) : undefined,
    imageUrl: row.image_url ? String(row.image_url) : null,
    available: Boolean(row.available),
    weight: typeof attrs.weight === "string" ? attrs.weight : undefined,
    dietaryTag:
      dietary === "Veg" || dietary === "Eggless" || dietary === "Contains egg"
        ? dietary
        : undefined,
    cycle: typeof attrs.cycle === "string" ? attrs.cycle : undefined,
    duration: typeof attrs.duration === "string" ? attrs.duration : undefined,
  };
}

export function mapHighlightRow(row: Record<string, unknown>): TenantHighlightItem {
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    body: String(row.body ?? ""),
    priceTag: row.price_tag ? String(row.price_tag) : undefined,
    imageUrl: row.image_url ? String(row.image_url) : null,
    activeFrom: String(row.active_from ?? ""),
    activeTo: String(row.active_to ?? ""),
    enabled: Boolean(row.enabled),
  };
}

export function mapScheduleRow(row: Record<string, unknown>): TenantScheduleRow {
  return {
    id: String(row.id),
    dayOrLabel: String(row.day_or_label ?? ""),
    timeRange: String(row.time_range ?? ""),
    detail: String(row.detail ?? ""),
  };
}

export function mapTeamRow(
  row: Record<string, unknown>
): TenantTeamMember & { photoUrl: string | null } {
  return {
    id: String(row.id),
    name: String(row.name ?? ""),
    role: String(row.role ?? ""),
    bio: String(row.bio ?? ""),
    photoUrl: row.photo_url ? String(row.photo_url) : null,
    visible: Boolean(row.visible),
  };
}

export function mapGalleryPhotoRow(row: Record<string, unknown>): TenantGalleryPhoto {
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    category: String(row.category ?? "Featured"),
    tint: String(row.tint ?? "#e5e7eb"),
    imageUrl: row.media_url ? String(row.media_url) : null,
  };
}

export function mapVideoRow(row: Record<string, unknown>): TenantVideoItem {
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    url: String(row.media_url ?? ""),
  };
}

export function mapAboutBlockRow(
  row: Record<string, unknown>
): TenantAboutBlock & { mediaUrl: string | null } {
  const bt = String(row.block_type ?? "text");
  return {
    id: String(row.id),
    type: bt === "heading" || bt === "image" || bt === "video" ? bt : "text",
    content: String(row.content ?? ""),
    mediaUrl: row.media_url ? String(row.media_url) : null,
  };
}

export function mapFaqRow(row: Record<string, unknown>): TenantFaqRow {
  return {
    id: String(row.id),
    question: String(row.question ?? ""),
    answer: String(row.answer ?? ""),
  };
}

export function mapBranchRow(
  row: Record<string, unknown>
): TenantBranch & {
  secondaryPhone: string;
  email: string;
  whatsappNumber: string;
  orderCutoffNote: string;
  mapUrl: string | null;
  socialLinks: Record<string, string>;
  isPrimary: boolean;
} {
  return {
    id: String(row.id),
    name: String(row.name ?? ""),
    address: String(row.address ?? ""),
    phone: String(row.primary_phone ?? ""),
    secondaryPhone: String(row.secondary_phone ?? ""),
    email: String(row.email ?? ""),
    whatsappNumber: String(row.whatsapp_number ?? ""),
    hours: String(row.hours ?? ""),
    orderCutoffNote: String(row.order_cutoff_note ?? ""),
    mapUrl: row.map_url ? String(row.map_url) : null,
    socialLinks: (row.social_links ?? {}) as Record<string, string>,
    isPrimary: Boolean(row.is_primary),
  };
}

export function mapReviewRow(row: Record<string, unknown>): TenantReviewItem {
  return {
    id: String(row.id),
    author: String(row.author ?? ""),
    rating: Number(row.rating ?? 5),
    comment: String(row.comment ?? ""),
    dateLabel: String(row.reviewed_at_label ?? ""),
    visible: Boolean(row.visible),
  };
}

export function mapRequestRow(row: Record<string, unknown>): TenantRequestItem {
  const payload = (row.payload ?? {}) as Record<string, unknown>;
  const details: Record<string, string> = {};
  for (const [k, v] of Object.entries(payload)) {
    if (v !== null && v !== undefined && v !== "") details[k] = String(v);
  }
  const st = String(row.status ?? "new");
  return {
    id: String(row.id),
    customerName: String(row.customer_name ?? ""),
    phone: String(row.phone ?? ""),
    typeLabel: String(row.request_type ?? "Enquiry"),
    summary: String(row.summary ?? ""),
    details,
    status: st === "replied" || st === "done" || st === "archived" ? st : "new",
    internalNote: row.internal_note ? String(row.internal_note) : "",
    createdAt: String(row.created_at ?? ""),
  };
}

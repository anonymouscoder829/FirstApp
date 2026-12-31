import "server-only";

import { randomUUID } from "node:crypto";
import type {
  AdminRole,
  AuditLogEntry,
  PaymentRecord,
  PlanTier,
  TenantRecord,
  TierFeatureMatrix,
} from "@/features/superadmin/types";
import {
  AppError,
  badRequest,
  conflict,
  forbidden,
  mapDatabaseError,
  notFound,
  payloadTooLarge,
  tenantInactive,
} from "@/lib/api/errors";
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
import {
  detectImageMagicType,
  validateTenantMediaPath,
} from "@/lib/api/security";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  buildTenantUrls,
  isReservedSubdomain,
} from "@/lib/tenant/host";
import { generateTemporaryPassword } from "@/server/security/password";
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
import type {
  BackendAdapter,
  PublicStorefrontData,
  TenantWorkspaceResponse,
  UploadedMediaResult,
} from "../contract";
import { cloneStarterContentFromDemo } from "./starter-content";
import {
  mapAboutBlockRow,
  mapAuditLogRow,
  mapBranchRow,
  mapCatalogueItemRow,
  mapDemoLeadRow,
  mapFaqRow,
  mapGalleryPhotoRow,
  mapHighlightRow,
  mapPaymentRow,
  mapRequestRow,
  mapReviewRow,
  mapScheduleRow,
  mapSectionRow,
  mapSlideRow,
  mapStaffRow,
  mapTeamRow,
  mapTenantRow,
  mapVideoRow,
} from "./mappers";

const MEDIA_BUCKET = "tenant-media";
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const TENANT_SELECT =
  "id, subdomain, custom_domain, custom_domain_status, business_name, owner_name, owner_email, owner_phone, business_type_id, theme_id, plan_tier, status, admin_locale, admin_tour_completed_at, is_demo, trial_ends_on, subscription_ends_on, flagged_content, internal_notes, storage_used_bytes, storage_limit_mb, announcement_text, announcement_enabled, slideshow_interval_sec, logo_text, primary_logo_url, header_logo_url, favicon_url, google_place_id, google_connected, seo, metadata, created_at, updated_at, business_types(key, name, primary_cta, labels), themes(slug, name, layout, typography, colors, radius)";

function slugifyCategory(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "general";
}

function buildTierMatrix(
  rows: Array<{ plan_tier: string; feature_key: string; enabled: boolean }>
): TierFeatureMatrix {
  const matrix: TierFeatureMatrix = { normal: {}, pro: {}, super: {} };
  for (const row of rows) {
    const tier = row.plan_tier as PlanTier;
    if (tier in matrix) {
      matrix[tier][row.feature_key] = Boolean(row.enabled);
    }
  }
  return matrix;
}

export class SupabaseBackendAdapter implements BackendAdapter {
  // ---------------------------------------------------------------------------
  // Auth
  // ---------------------------------------------------------------------------

  async signInWithPassword(
    email: string,
    password: string
  ): Promise<SessionProfile> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      throw new AppError(
        401,
        "INVALID_CREDENTIALS",
        "Invalid email or password."
      );
    }

    const { data: profile, error: pErr } = await supabase
      .from("profiles")
      .select(
        "id, full_name, email, role, tenant_id, must_change_password, active, tenants(subdomain)"
      )
      .eq("id", data.user.id)
      .maybeSingle();

    if (pErr) {
      console.error("[Auth] Failed to load profile after sign-in", {
        userId: data.user.id,
        code: pErr.code,
        message: pErr.message,
      });
      await supabase.auth.signOut();
      throw mapDatabaseError(pErr, "Unable to load account profile.");
    }

    if (!profile || !profile.active) {
      await supabase.auth.signOut();
      throw forbidden("This account is inactive or not authorized.");
    }

    const tenantJoin = profile.tenants as
      | { subdomain?: string }
      | Array<{ subdomain?: string }>
      | null;
    const subdomain = Array.isArray(tenantJoin)
      ? tenantJoin[0]?.subdomain ?? null
      : tenantJoin?.subdomain ?? null;

    return {
      id: profile.id,
      name: profile.full_name,
      email: profile.email,
      role: profile.role as SessionProfile["role"],
      tenantId: profile.tenant_id,
      subdomain,
      mustChangePassword: Boolean(profile.must_change_password),
      active: Boolean(profile.active),
    };
  }

  async signOut(): Promise<void> {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }

  async updateOwnPassword(userId: string, newPassword: string): Promise<void> {
    const supabase = await createSupabaseServerClient();
    const { error: authErr } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (authErr) {
      throw mapDatabaseError(authErr, "Failed to update password.");
    }

    const { error: profileErr } = await supabase
      .from("profiles")
      .update({ must_change_password: false })
      .eq("id", userId);
    if (profileErr) {
      throw mapDatabaseError(profileErr, "Failed to update account state.");
    }
  }

  async recordLoginTimestamp(userId: string): Promise<void> {
    const admin = createSupabaseAdminClient();
    await admin
      .from("profiles")
      .update({ last_login_at: new Date().toISOString() })
      .eq("id", userId);
  }

  // ---------------------------------------------------------------------------
  // Public & Catalog
  // ---------------------------------------------------------------------------

  async getPlatformCatalog(): Promise<PlatformCatalogData> {
    const supabase = await createSupabaseServerClient();
    const [btRes, tierRes, themeRes, featRes, tfRes] = await Promise.all([
      supabase
        .from("business_types")
        .select("id, key, name, description, primary_cta, labels, default_section_order")
        .eq("is_active", true)
        .order("sort_order"),
      supabase
        .from("plan_tiers")
        .select("key, name, tagline, rank, default_storage_limit_mb, badge, is_featured")
        .eq("is_active", true)
        .order("rank"),
      supabase
        .from("themes")
        .select("id, slug, name, description, summary, layout, typography, colors, radius, business_types(key)")
        .eq("is_active", true)
        .order("sort_order"),
      supabase
        .from("features")
        .select("key, label, description")
        .eq("is_active", true)
        .order("key"),
      supabase.from("tier_features").select("plan_tier, feature_key, enabled"),
    ]);

    if (btRes.error) throw mapDatabaseError(btRes.error, "Failed to load business types.");
    if (tierRes.error) throw mapDatabaseError(tierRes.error, "Failed to load plan tiers.");
    if (themeRes.error) throw mapDatabaseError(themeRes.error, "Failed to load themes.");
    if (featRes.error) throw mapDatabaseError(featRes.error, "Failed to load features.");
    if (tfRes.error) throw mapDatabaseError(tfRes.error, "Failed to load tier features.");

    return {
      businessTypes: (btRes.data ?? []).map((bt) => ({
        id: bt.id,
        key: bt.key,
        name: bt.name,
        description: bt.description,
        primaryCta: bt.primary_cta,
        labels: (bt.labels ?? {}) as Record<string, string>,
        defaultSectionOrder: (bt.default_section_order ?? []) as string[],
      })),
      planTiers: (tierRes.data ?? []).map((p) => ({
        key: p.key as PlanTier,
        name: p.name,
        tagline: p.tagline,
        rank: p.rank,
        defaultStorageLimitMb: p.default_storage_limit_mb,
        badge: p.badge,
        isFeatured: Boolean(p.is_featured),
      })),
      themes: (themeRes.data ?? []).map((t) => {
        const btJoin = t.business_types as { key?: string } | Array<{ key?: string }> | null;
        const btKey = Array.isArray(btJoin) ? btJoin[0]?.key ?? "" : btJoin?.key ?? "";
        return {
          id: t.id,
          businessTypeKey: btKey,
          slug: t.slug,
          name: t.name,
          description: t.description,
          summary: t.summary,
          layout: (t.layout ?? {}) as Record<string, unknown>,
          typography: (t.typography ?? {}) as Record<string, unknown>,
          colors: (t.colors ?? {}) as Record<string, unknown>,
          radius: t.radius,
        };
      }),
      features: (featRes.data ?? []).map((f) => ({
        key: f.key,
        label: f.label,
        description: f.description,
      })),
      tierFeatures: buildTierMatrix(tfRes.data ?? []),
    };
  }

  async createDemoLead(input: CreateDemoLeadInput): Promise<DemoLeadRecord> {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("demo_leads")
      .insert({
        name: input.name,
        phone: input.phone,
        business_name: input.businessName,
        business_type_key: input.businessTypeKey,
        selected_theme_key: input.selectedThemeKey ?? null,
        selected_plan_tier: input.selectedPlanTier ?? null,
        source: input.source ?? "form",
        chat_summary: input.chatSummary ?? "",
        status: "new",
      })
      .select("*")
      .single();

    if (error || !data) {
      throw mapDatabaseError(error, "Unable to save callback request.");
    }

    // Link converted chat session back to this lead (best-effort)
    if (input.chatSessionId) {
      await admin
        .from("chat_sessions")
        .update({
          lead_id: data.id,
          status: "lead_captured",
          last_message_at: new Date().toISOString(),
        })
        .eq("id", input.chatSessionId);
    }

    return mapDemoLeadRow(data);
  }

  async recordChatTurn(input: {
    sessionId?: string | null;
    visitorKey: string;
    sourcePath: string;
    userAgentSummary: string;
    userMessage: string;
    assistantMessage: string;
    intentKey: string;
    wasFallback: boolean;
    metadata?: Record<string, unknown>;
  }): Promise<{ sessionId: string }> {
    const admin = createSupabaseAdminClient();
    let sessionId = input.sessionId ?? null;
    let currentMessageCount = 0;
    let currentUnansweredCount = 0;

    if (sessionId) {
      const { data: existing } = await admin
        .from("chat_sessions")
        .select("id, visitor_key, message_count, unanswered_count")
        .eq("id", sessionId)
        .maybeSingle();

      // Ensure callers can only append to a session matching their visitorKey
      if (existing && existing.visitor_key === input.visitorKey) {
        currentMessageCount = Number(existing.message_count ?? 0);
        currentUnansweredCount = Number(existing.unanswered_count ?? 0);
      } else {
        sessionId = null;
      }
    }

    if (!sessionId) {
      const { data: createdSession, error: sErr } = await admin
        .from("chat_sessions")
        .insert({
          visitor_key: input.visitorKey,
          source_path: input.sourcePath,
          user_agent_summary: input.userAgentSummary,
          status: "open",
        })
        .select("id")
        .single();

      if (sErr || !createdSession) {
        throw mapDatabaseError(sErr, "Unable to initialize chat session.");
      }
      sessionId = String(createdSession.id);
    }

    const { error: msgErr } = await admin.from("chat_messages").insert([
      {
        session_id: sessionId,
        sender: "user",
        message_text: input.userMessage,
        intent_key: input.intentKey,
        was_fallback: input.wasFallback,
        metadata: {},
      },
      {
        session_id: sessionId,
        sender: "assistant",
        message_text: input.assistantMessage,
        intent_key: input.intentKey,
        was_fallback: false,
        metadata: input.metadata ?? {},
      },
    ]);

    if (msgErr) {
      console.error("[Assistant] Failed to insert chat messages", {
        sessionId,
        code: msgErr.code,
        message: msgErr.message,
      });
      throw mapDatabaseError(msgErr, "Unable to store chat message.");
    }

    await admin
      .from("chat_sessions")
      .update({
        message_count: currentMessageCount + 2,
        unanswered_count: currentUnansweredCount + (input.wasFallback ? 1 : 0),
        last_message_at: new Date().toISOString(),
      })
      .eq("id", sessionId);

    return { sessionId };
  }

  async getPublicStorefrontBySubdomain(
    subdomain: string
  ): Promise<PublicStorefrontData> {
    const admin = createSupabaseAdminClient();
    const { data: tenant, error } = await admin
      .from("tenants")
      .select(
        "id, subdomain, business_name, business_type_id, plan_tier, status, announcement_text, announcement_enabled, slideshow_interval_sec, logo_text, primary_logo_url, header_logo_url, favicon_url, seo, business_types(key), themes(id, slug, name, layout, typography, colors, radius)"
      )
      .eq("subdomain", subdomain.toLowerCase())
      .maybeSingle();

    if (error) throw mapDatabaseError(error, "Failed to load site.");
    if (!tenant) throw notFound("This business website does not exist.");
    if (tenant.status === "inactive") {
      throw tenantInactive("This website is temporarily unavailable.");
    }

    const today = new Date().toISOString().slice(0, 10);
    const tid = tenant.id as string;
    const btId = tenant.business_type_id as string;

    const [
      sectionDefsRes,
      btSectionsRes,
      sectionsRes,
      slidesRes,
      catRes,
      hlRes,
      schedRes,
      teamRes,
      galleryRes,
      aboutRes,
      faqRes,
      branchRes,
      revRes,
      features,
    ] = await Promise.all([
      admin.from("section_definitions").select("*").eq("is_active", true).order("default_position"),
      admin.from("business_type_sections").select("*").eq("business_type_id", btId).order("default_position"),
      // Fetch ALL tenant_sections (including enabled=false) so explicit hides override default_enabled=true
      admin.from("tenant_sections").select("*").eq("tenant_id", tid).order("position"),
      admin.from("slides").select("*").eq("tenant_id", tid).eq("enabled", true).order("position"),
      admin.from("catalogue_items").select("*").eq("tenant_id", tid).eq("available", true).order("position"),
      admin.from("highlights").select("*").eq("tenant_id", tid).eq("enabled", true).lte("active_from", today).gte("active_to", today).order("position"),
      admin.from("schedule_entries").select("*").eq("tenant_id", tid).eq("enabled", true).order("position"),
      admin.from("team_members").select("*").eq("tenant_id", tid).eq("visible", true).order("position"),
      admin.from("gallery_items").select("*").eq("tenant_id", tid).eq("enabled", true).order("position"),
      admin.from("about_blocks").select("*").eq("tenant_id", tid).order("position"),
      admin.from("faqs").select("*").eq("tenant_id", tid).eq("enabled", true).order("position"),
      admin.from("branches").select("*").eq("tenant_id", tid).order("position"),
      admin.from("reviews").select("*").eq("tenant_id", tid).eq("visible", true).order("created_at", { ascending: false }),
      this.getTenantEffectiveFeatures(tid),
    ]);

    const btJoin = tenant.business_types as { key?: string } | Array<{ key?: string }> | null;
    const btKey = Array.isArray(btJoin) ? btJoin[0]?.key ?? "bakery" : btJoin?.key ?? "bakery";
    const thJoin = tenant.themes as Record<string, unknown> | Array<Record<string, unknown>> | null;
    const theme = (Array.isArray(thJoin) ? thJoin[0] : thJoin) ?? {};
    const galleryRows = (galleryRes.data ?? []) as Array<Record<string, unknown>>;

    const sectionDefinitions: SectionDefinitionRecord[] = (sectionDefsRes.data ?? []).map((d) => ({
      key: String(d.key),
      name: String(d.name),
      description: String(d.description ?? ""),
      scope: d.scope === "niche" ? "niche" : "core",
      requiredFeatureKey: d.required_feature_key ? String(d.required_feature_key) : null,
      isRequired: Boolean(d.is_required),
      isReorderable: Boolean(d.is_reorderable),
      positionLock: d.position_lock === "top" || d.position_lock === "bottom" ? d.position_lock : null,
      defaultPosition: Number(d.default_position ?? 50),
      isActive: Boolean(d.is_active),
    }));

    const businessTypeSections: BusinessTypeSectionRecord[] = (btSectionsRes.data ?? []).map((b) => ({
      businessTypeKey: btKey,
      sectionKey: String(b.section_key),
      enabled: Boolean(b.enabled),
      defaultEnabled: Boolean(b.default_enabled),
      defaultPosition: Number(b.default_position ?? 50),
      labelOverride: b.label_override ? String(b.label_override) : null,
      descriptionOverride: b.description_override ? String(b.description_override) : null,
      defaultSettings: (b.default_settings ?? {}) as Record<string, unknown>,
    }));

    const tenantSectionRows = (sectionsRes.data ?? []).map((s) => ({
      sectionKey: String(s.section_key),
      title: String(s.title ?? ""),
      description: String(s.description ?? ""),
      position: Number(s.position ?? 0),
      enabled: Boolean(s.enabled),
      settings: (s.settings ?? {}) as Record<string, unknown>,
    }));

    return {
      tenant: {
        id: tid,
        subdomain: String(tenant.subdomain),
        businessName: String(tenant.business_name),
        businessType: btKey,
        themeSlug: String(theme.slug ?? ""),
        status: tenant.status === "trial" ? "trial" : "active",
        announcement: String(tenant.announcement_text ?? ""),
        announcementEnabled: Boolean(tenant.announcement_enabled),
        slideshowIntervalSec: Number(tenant.slideshow_interval_sec ?? 5),
        logoText: String(tenant.logo_text ?? tenant.business_name),
        primaryLogoUrl: tenant.primary_logo_url ? String(tenant.primary_logo_url) : null,
        headerLogoUrl: tenant.header_logo_url ? String(tenant.header_logo_url) : null,
        faviconUrl: tenant.favicon_url ? String(tenant.favicon_url) : null,
        seo: (tenant.seo ?? {}) as Record<string, unknown>,
      },
      theme: {
        id: String(theme.id ?? ""),
        slug: String(theme.slug ?? ""),
        name: String(theme.name ?? ""),
        layout: (theme.layout ?? {}) as Record<string, unknown>,
        typography: (theme.typography ?? {}) as Record<string, unknown>,
        colors: (theme.colors ?? {}) as Record<string, unknown>,
        radius: String(theme.radius ?? "6px"),
      },
      effectiveFeatures: features,
      sectionDefinitions,
      businessTypeSections,
      tenantSections: tenantSectionRows,
      sections: (sectionsRes.data ?? []).filter((s) => s.enabled).map(mapSectionRow),
      slides: (slidesRes.data ?? []).map(mapSlideRow),
      catalogue: (catRes.data ?? []).map(mapCatalogueItemRow),
      highlights: (hlRes.data ?? []).map(mapHighlightRow),
      schedule: (schedRes.data ?? []).map(mapScheduleRow),
      team: (teamRes.data ?? []).map(mapTeamRow),
      photos: galleryRows.filter((g) => g.kind === "photo").map(mapGalleryPhotoRow),
      videos: galleryRows.filter((g) => g.kind === "video").map(mapVideoRow),
      aboutBlocks: (aboutRes.data ?? []).map(mapAboutBlockRow),
      faqs: (faqRes.data ?? []).map(mapFaqRow),
      branches: (branchRes.data ?? []).map(mapBranchRow),
      reviews: (revRes.data ?? []).map(mapReviewRow),
    };
  }

  async createCustomerRequest(
    subdomain: string,
    input: CreateCustomerRequestInput
  ): Promise<{ id: string; status: string; createdAt: string }> {
    const admin = createSupabaseAdminClient();
    const { data: tenant, error: tErr } = await admin
      .from("tenants")
      .select("id, status")
      .eq("subdomain", subdomain.toLowerCase())
      .maybeSingle();

    if (tErr) throw mapDatabaseError(tErr, "Failed to verify business.");
    if (!tenant) throw notFound("This business website does not exist.");
    if (tenant.status === "inactive") {
      throw tenantInactive("This website is not accepting enquiries right now.");
    }

    const { data, error } = await admin
      .from("requests")
      .insert({
        tenant_id: tenant.id,
        request_type: input.requestType,
        customer_name: input.customerName,
        phone: input.phone,
        email: input.email,
        summary: input.summary,
        payload: input.payload,
        scheduled_for: input.scheduledFor ?? null,
        status: "new",
      })
      .select("id, status, created_at")
      .single();

    if (error || !data) {
      throw mapDatabaseError(error, "Unable to submit your request.");
    }

    return {
      id: String(data.id),
      status: String(data.status),
      createdAt: String(data.created_at),
    };
  }

  // ---------------------------------------------------------------------------
  // Audit
  // ---------------------------------------------------------------------------

  async writeAuditLog(entry: AuditEntryInput): Promise<AuditLogEntry> {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("audit_log")
      .insert({
        actor_id: entry.actorId,
        actor_name: entry.actorName,
        actor_role: entry.actorRole,
        tenant_id: entry.tenantId,
        tenant_label: entry.tenantLabel,
        action: entry.action,
        metadata: entry.metadata ?? {},
      })
      .select("*")
      .single();

    if (error || !data) {
      throw mapDatabaseError(error, "Failed to write audit log.");
    }
    return mapAuditLogRow(data);
  }

  // ---------------------------------------------------------------------------
  // Superadmin
  // ---------------------------------------------------------------------------

  async getAdminOverview(): Promise<AdminOverviewData> {
    const supabase = await createSupabaseServerClient();
    const now = new Date();
    const weekAhead = new Date(now);
    weekAhead.setDate(weekAhead.getDate() + 7);
    const weekAheadStr = weekAhead.toISOString().slice(0, 10);
    const monthStartStr = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .slice(0, 10);

    const [tenantsRes, paymentsRes, leadsRes, auditRes] = await Promise.all([
      supabase
        .from("tenants")
        .select("id, status, is_demo, flagged_content, subscription_ends_on"),
      supabase
        .from("payments")
        .select("amount_inr")
        .gte("paid_at", monthStartStr),
      supabase
        .from("demo_leads")
        .select("id", { count: "exact", head: true })
        .eq("status", "new"),
      supabase
        .from("audit_log")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(8),
    ]);

    if (tenantsRes.error) throw mapDatabaseError(tenantsRes.error, "Failed to load overview.");

    const tenants = tenantsRes.data ?? [];
    const realTenants = tenants.filter((t) => !t.is_demo);
    const revenueThisMonthInr = (paymentsRes.data ?? []).reduce(
      (sum, row) => sum + Number(row.amount_inr ?? 0),
      0
    );

    return {
      counts: {
        totalTenants: realTenants.length,
        active: realTenants.filter((t) => t.status === "active").length,
        trial: realTenants.filter((t) => t.status === "trial").length,
        inactive: realTenants.filter((t) => t.status === "inactive").length,
        expiringSoon: realTenants.filter(
          (t) =>
            t.status !== "inactive" &&
            t.subscription_ends_on &&
            String(t.subscription_ends_on) <= weekAheadStr
        ).length,
        flagged: realTenants.filter((t) => Boolean(t.flagged_content)).length,
        newLeads: leadsRes.count ?? 0,
      },
      revenueThisMonthInr,
      recentAudit: (auditRes.data ?? []).map(mapAuditLogRow),
    };
  }

  async checkSubdomainAvailability(slug: string) {
    const clean = slug.trim().toLowerCase();
    const { domain } = buildTenantUrls(clean);

    if (
      clean.length < 2 ||
      clean.length > 50 ||
      !/^[a-z0-9]([a-z0-9-]{0,48}[a-z0-9])?$/.test(clean)
    ) {
      return {
        slug: clean,
        status: "invalid" as const,
        message: "Use 2-50 lowercase letters, numbers, or single hyphens.",
      };
    }

    if (isReservedSubdomain(clean)) {
      return {
        slug: clean,
        status: "reserved" as const,
        message: `"${clean}" is reserved for platform use.`,
      };
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("tenants")
      .select("id")
      .eq("subdomain", clean)
      .maybeSingle();

    if (error) throw mapDatabaseError(error, "Failed to check subdomain.");

    if (data) {
      return {
        slug: clean,
        status: "taken" as const,
        message: `${domain} is already taken.`,
      };
    }

    return {
      slug: clean,
      status: "available" as const,
      message: `${domain} is available`,
    };
  }

  async listTenants(
    filters: TenantListFilters
  ): Promise<{ items: TenantRecord[]; total: number }> {
    const supabase = await createSupabaseServerClient();
    const from = (filters.page - 1) * filters.pageSize;
    const to = from + filters.pageSize - 1;

    let query = supabase
      .from("tenants")
      .select(TENANT_SELECT, { count: "exact" })
      .order("created_at", { ascending: false });

    if (filters.status) query = query.eq("status", filters.status);
    if (filters.planTier) query = query.eq("plan_tier", filters.planTier);
    if (filters.includeDemo === false) query = query.eq("is_demo", false);
    if (filters.q) {
      const safeQ = filters.q.replace(/[%_,]/g, "");
      query = query.or(
        `business_name.ilike.%${safeQ}%,subdomain.ilike.%${safeQ}%,owner_email.ilike.%${safeQ}%`
      );
    }

    if (filters.businessType) {
      const { data: bt } = await supabase
        .from("business_types")
        .select("id")
        .eq("key", filters.businessType)
        .maybeSingle();
      if (!bt) return { items: [], total: 0 };
      query = query.eq("business_type_id", bt.id);
    }

    const { data: rows, error, count } = await query.range(from, to);
    if (error) throw mapDatabaseError(error, "Failed to list tenants.");

    const tenantIds = (rows ?? []).map((r) => String(r.id));
    if (tenantIds.length === 0) return { items: [], total: count ?? 0 };

    const [overridesRes, paymentsRes, profilesRes, reqsRes] = await Promise.all([
      supabase
        .from("tenant_feature_overrides")
        .select("tenant_id, feature_key, enabled")
        .in("tenant_id", tenantIds),
      supabase
        .from("payments")
        .select("*")
        .in("tenant_id", tenantIds)
        .order("paid_at", { ascending: false }),
      supabase
        .from("profiles")
        .select("tenant_id, last_login_at, must_change_password")
        .eq("role", "tenant_admin")
        .in("tenant_id", tenantIds),
      supabase.from("requests").select("tenant_id").in("tenant_id", tenantIds),
    ]);

    const overridesByTenant = new Map<string, Record<string, boolean>>();
    for (const row of overridesRes.data ?? []) {
      const map = overridesByTenant.get(row.tenant_id) ?? {};
      map[row.feature_key] = Boolean(row.enabled);
      overridesByTenant.set(row.tenant_id, map);
    }

    const lastPaymentByTenant = new Map<string, PaymentRecord>();
    for (const row of paymentsRes.data ?? []) {
      if (!lastPaymentByTenant.has(row.tenant_id)) {
        lastPaymentByTenant.set(row.tenant_id, mapPaymentRow(row));
      }
    }

    const profileByTenant = new Map<
      string,
      { lastLoginAt: string | null; mustChangePassword: boolean }
    >();
    for (const row of profilesRes.data ?? []) {
      if (row.tenant_id) {
        profileByTenant.set(row.tenant_id, {
          lastLoginAt: row.last_login_at ? String(row.last_login_at) : null,
          mustChangePassword: Boolean(row.must_change_password),
        });
      }
    }

    const reqCountByTenant = new Map<string, number>();
    for (const row of reqsRes.data ?? []) {
      reqCountByTenant.set(
        row.tenant_id,
        (reqCountByTenant.get(row.tenant_id) ?? 0) + 1
      );
    }

    const items = (rows ?? []).map((row) => {
      const tid = String(row.id);
      const prof = profileByTenant.get(tid);
      return mapTenantRow(row as Record<string, unknown>, {
        featureOverrides: overridesByTenant.get(tid) ?? {},
        lastPayment: lastPaymentByTenant.get(tid) ?? null,
        enquiriesCount: reqCountByTenant.get(tid) ?? 0,
        lastLoginAt: prof?.lastLoginAt ?? null,
        mustChangePassword: prof?.mustChangePassword,
      });
    });

    return { items, total: count ?? items.length };
  }

  async getTenantDetail(tenantId: string): Promise<TenantDetailData> {
    const supabase = await createSupabaseServerClient();
    const { data: row, error } = await supabase
      .from("tenants")
      .select(TENANT_SELECT)
      .eq("id", tenantId)
      .maybeSingle();

    if (error) throw mapDatabaseError(error, "Failed to load tenant.");
    if (!row) throw notFound("Tenant not found.");

    const [paymentsRes, auditRes, overridesRes, profileRes, reqCountRes, modulesRes, effectiveFeatures] =
      await Promise.all([
        supabase
          .from("payments")
          .select("*, tenants(business_name, subdomain)")
          .eq("tenant_id", tenantId)
          .order("paid_at", { ascending: false }),
        supabase
          .from("audit_log")
          .select("*")
          .eq("tenant_id", tenantId)
          .order("created_at", { ascending: false })
          .limit(50),
        supabase
          .from("tenant_feature_overrides")
          .select("feature_key, enabled")
          .eq("tenant_id", tenantId),
        supabase
          .from("profiles")
          .select("last_login_at, must_change_password")
          .eq("tenant_id", tenantId)
          .eq("role", "tenant_admin")
          .maybeSingle(),
        supabase
          .from("requests")
          .select("id", { count: "exact", head: true })
          .eq("tenant_id", tenantId),
        supabase
          .from("tenant_modules")
          .select("module_key, enabled, config")
          .eq("tenant_id", tenantId),
        this.getTenantEffectiveFeatures(tenantId),
      ]);

    const overrides: Record<string, boolean> = {};
    for (const o of overridesRes.data ?? []) {
      overrides[o.feature_key] = Boolean(o.enabled);
    }
    const payments = (paymentsRes.data ?? []).map(mapPaymentRow);

    return {
      tenant: mapTenantRow(row as Record<string, unknown>, {
        featureOverrides: overrides,
        lastPayment: payments[0] ?? null,
        enquiriesCount: reqCountRes.count ?? 0,
        lastLoginAt: profileRes.data?.last_login_at ?? null,
        mustChangePassword: Boolean(profileRes.data?.must_change_password),
      }),
      payments,
      auditLog: (auditRes.data ?? []).map(mapAuditLogRow),
      effectiveFeatures,
      modules: (modulesRes.data ?? []).map((m) => ({
        moduleKey: String(m.module_key),
        enabled: Boolean(m.enabled),
        config: (m.config ?? {}) as Record<string, unknown>,
      })),
    };
  }

  async resolveTenantIdBySubdomain(subdomain: string): Promise<string | null> {
    const admin = createSupabaseAdminClient();
    const { data } = await admin
      .from("tenants")
      .select("id")
      .eq("subdomain", subdomain.trim().toLowerCase())
      .maybeSingle();
    return data?.id ? String(data.id) : null;
  }

  async createTenant(
    actor: SessionProfile,
    input: CreateTenantPayload
  ): Promise<CreateTenantResult> {
    const slug = input.subdomain.trim().toLowerCase();
    if (isReservedSubdomain(slug)) {
      throw conflict(`"${slug}" is reserved for platform use.`, {
        subdomain: ["Reserved subdomain"],
      });
    }

    const admin = createSupabaseAdminClient();

    // 1. Pre-check uniqueness & resolve catalog foreign keys
    const [existingTenant, btRes, tierRes] = await Promise.all([
      admin.from("tenants").select("id").eq("subdomain", slug).maybeSingle(),
      admin
        .from("business_types")
        .select("id, key, default_section_order, labels")
        .eq("key", input.businessType)
        .eq("is_active", true)
        .maybeSingle(),
      admin
        .from("plan_tiers")
        .select("key, default_storage_limit_mb")
        .eq("key", input.planTier)
        .maybeSingle(),
    ]);

    if (existingTenant.data) {
      throw conflict(`${slug} is already taken.`, {
        subdomain: ["Subdomain is already registered"],
      });
    }
    if (!btRes.data) throw badRequest("Selected business type is not available.");
    if (!tierRes.data) throw badRequest("Selected plan tier is not available.");

    const { data: theme } = await admin
      .from("themes")
      .select("id, slug")
      .eq("business_type_id", btRes.data.id)
      .eq("slug", input.themeSlug)
      .eq("is_active", true)
      .maybeSingle();

    if (!theme) {
      throw badRequest(
        `Theme "${input.themeSlug}" does not belong to business type "${input.businessType}".`
      );
    }

    // 2. Provision Auth user first; track ID so we can rollback cleanly if DB inserts fail
    const temporaryPassword =
      input.credentialMode === "manual" && input.manualPassword
        ? input.manualPassword
        : generateTemporaryPassword(14);

    const { data: authData, error: authErr } = await admin.auth.admin.createUser({
      email: input.ownerEmail,
      password: temporaryPassword,
      email_confirm: true,
    });

    if (authErr || !authData.user) {
      const msg = authErr?.message ?? "Could not create tenant admin account.";
      if (/already|exists|registered/i.test(msg)) {
        throw conflict("An account with this admin email already exists.", {
          ownerEmail: ["Email already in use"],
        });
      }
      throw new AppError(400, "BAD_REQUEST", msg);
    }

    const createdUserId = authData.user.id;
    let createdTenantId: string | null = null;

    try {
      const { data: tenantRow, error: tenantErr } = await admin
        .from("tenants")
        .insert({
          subdomain: slug,
          business_name: input.businessName,
          owner_name: input.ownerName,
          owner_email: input.ownerEmail,
          owner_phone: input.ownerPhone,
          business_type_id: btRes.data.id,
          theme_id: theme.id,
          plan_tier: tierRes.data.key,
          status: input.status,
          is_demo: false,
          trial_ends_on: input.status === "trial" ? input.expiryDate : null,
          subscription_ends_on: input.expiryDate,
          internal_notes: input.internalNotes ?? "",
          storage_limit_mb: tierRes.data.default_storage_limit_mb,
          logo_text: input.businessName,
        })
        .select(TENANT_SELECT)
        .single();

      if (tenantErr || !tenantRow) {
        throw mapDatabaseError(tenantErr, "Failed to create tenant record.");
      }

      createdTenantId = String(tenantRow.id);

      const { error: profileErr } = await admin.from("profiles").insert({
        id: createdUserId,
        full_name: input.ownerName,
        email: input.ownerEmail,
        role: "tenant_admin",
        tenant_id: createdTenantId,
        must_change_password: true,
        active: true,
      });

      if (profileErr) {
        throw mapDatabaseError(profileErr, "Failed to link tenant admin profile.");
      }

      // Seed tenant_sections from Layer A (business_type_sections + section_definitions)
      // so new tenants inherit Superadmin-configured labels, descriptions, order & defaultEnabled!
      const { data: btSectionRows } = await admin
        .from("business_type_sections")
        .select(
          "section_key, default_enabled, default_position, label_override, description_override, default_settings, section_definitions(name, description, is_required)"
        )
        .eq("business_type_id", btRes.data.id)
        .eq("enabled", true)
        .order("default_position");

      const fallbackLabels = (btRes.data.labels ?? {}) as Record<string, string>;
      const fallbackOrder = Array.isArray(btRes.data.default_section_order)
        ? (btRes.data.default_section_order as string[])
        : ["hero", "highlights", "catalogue", "schedule", "gallery", "about", "reviews", "faq", "contact"];

      const sectionRows =
        btSectionRows && btSectionRows.length > 0
          ? btSectionRows.map((row) => {
              const defJoin = row.section_definitions as
                | { name?: string; description?: string; is_required?: boolean }
                | Array<{ name?: string; description?: string; is_required?: boolean }>
                | null;
              const def = Array.isArray(defJoin) ? defJoin[0] : defJoin;
              return {
                tenant_id: createdTenantId,
                section_key: String(row.section_key),
                title: String(row.label_override || def?.name || row.section_key),
                description: String(row.description_override || def?.description || ""),
                position: Number(row.default_position ?? 0),
                enabled: def?.is_required ? true : Boolean(row.default_enabled),
                settings: (row.default_settings ?? {}) as Record<string, unknown>,
              };
            })
          : fallbackOrder.map((key, idx) => ({
              tenant_id: createdTenantId,
              section_key: key,
              title: fallbackLabels[key] || key.charAt(0).toUpperCase() + key.slice(1),
              description: "",
              position: (idx + 1) * 10,
              enabled: true,
              settings: {},
            }));

      const enabledSectionKeys = new Set(
        sectionRows.map((row) => String(row.section_key))
      );

      // Clone real, editable starter content from demo-<businessType>
      // (strictly skips reviews, requests, payments, and demo contact details)
      const starterBranchMeta = await cloneStarterContentFromDemo(admin, {
        tenantId: createdTenantId,
        businessTypeKey: btRes.data.key,
        businessName: input.businessName,
        enabledSectionKeys,
      });

      await Promise.all([
        admin.from("tenant_sections").insert(sectionRows),
        admin.from("branches").insert({
          tenant_id: createdTenantId,
          name: "Main branch",
          address: "Update your address in Contact & Branches",
          primary_phone: input.ownerPhone,
          whatsapp_number: input.ownerPhone,
          email: input.ownerEmail,
          hours: starterBranchMeta?.hours ?? "",
          order_cutoff_note: starterBranchMeta?.orderCutoffNote ?? "",
          is_primary: true,
          position: 0,
        }),
      ]);

      await this.writeAuditLog({
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        tenantId: createdTenantId,
        tenantLabel: `${input.businessName} (${slug})`,
        action: "Tenant created",
        metadata: {
          businessType: input.businessType,
          themeSlug: input.themeSlug,
          planTier: input.planTier,
          status: input.status,
          credentialMode: input.credentialMode,
        },
      });

      const urls = buildTenantUrls(slug);
      return {
        tenant: mapTenantRow(tenantRow as Record<string, unknown>, {
          mustChangePassword: true,
        }),
        credentials: {
          email: input.ownerEmail,
          temporaryPassword,
          ...urls,
        },
      };
    } catch (err) {
      // Clean rollback so no orphan tenant or Auth user remains
      if (createdTenantId) {
        await admin.from("tenants").delete().eq("id", createdTenantId);
      }
      await admin.auth.admin.deleteUser(createdUserId);
      throw err;
    }
  }

  async updateTenant(
    actor: SessionProfile,
    tenantId: string,
    input: UpdateTenantPayload
  ): Promise<TenantRecord> {
    const supabase = await createSupabaseServerClient();
    const { data: existing, error: fErr } = await supabase
      .from("tenants")
      .select("id, business_name, subdomain, status, plan_tier, flagged_content")
      .eq("id", tenantId)
      .maybeSingle();

    if (fErr) throw mapDatabaseError(fErr, "Failed to load tenant.");
    if (!existing) throw notFound("Tenant not found.");

    const isSuper = actor.role === "superuser";
    const wantsSuperField =
      input.businessName !== undefined ||
      input.status !== undefined ||
      input.planTier !== undefined ||
      input.trialEndsOn !== undefined ||
      input.subscriptionEndsOn !== undefined ||
      input.storageLimitMb !== undefined ||
      input.customDomain !== undefined;

    if (wantsSuperField && !isSuper) {
      throw forbidden("Only a superuser can change tenant status, plan, or billing fields.");
    }

    const patch: Record<string, unknown> = {};
    if (input.businessName !== undefined) patch.business_name = input.businessName;
    if (input.status !== undefined) patch.status = input.status;
    if (input.planTier !== undefined) patch.plan_tier = input.planTier;
    if (input.internalNotes !== undefined) patch.internal_notes = input.internalNotes;
    if (input.flaggedContent !== undefined) patch.flagged_content = input.flaggedContent;
    if (input.trialEndsOn !== undefined) patch.trial_ends_on = input.trialEndsOn;
    if (input.subscriptionEndsOn !== undefined) patch.subscription_ends_on = input.subscriptionEndsOn;
    if (input.storageLimitMb !== undefined) patch.storage_limit_mb = input.storageLimitMb;
    if (input.customDomain !== undefined) patch.custom_domain = input.customDomain;

    const { data: updated, error: uErr } = await supabase
      .from("tenants")
      .update(patch)
      .eq("id", tenantId)
      .select(TENANT_SELECT)
      .single();

    if (uErr || !updated) {
      throw mapDatabaseError(uErr, "Failed to update tenant.");
    }

    const label = `${updated.business_name} (${updated.subdomain})`;
    const auditTasks: Array<Promise<AuditLogEntry>> = [];
    if (input.status && input.status !== existing.status) {
      auditTasks.push(
        this.writeAuditLog({
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          tenantId,
          tenantLabel: label,
          action: `Status changed to ${input.status}`,
          metadata: {
            previous: existing.status,
            next: input.status,
            note: input.status === "inactive" ? "Site suspended (HTTP 503)." : undefined,
          },
        })
      );
    }
    if (input.planTier && input.planTier !== existing.plan_tier) {
      auditTasks.push(
        this.writeAuditLog({
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          tenantId,
          tenantLabel: label,
          action: `Plan updated to ${input.planTier}`,
          metadata: { previous: existing.plan_tier, next: input.planTier },
        })
      );
    }
    if (
      input.flaggedContent !== undefined &&
      input.flaggedContent !== existing.flagged_content
    ) {
      auditTasks.push(
        this.writeAuditLog({
          actorId: actor.id,
          actorName: actor.name,
          actorRole: actor.role,
          tenantId,
          tenantLabel: label,
          action: input.flaggedContent
            ? "Content flagged for takedown"
            : "Content flag cleared",
        })
      );
    }

    // Run audit writes in parallel and return the already-updated row directly
    // (avoids 8 redundant round-trips to Supabase via getTenantDetail).
    if (auditTasks.length > 0) {
      await Promise.allSettled(auditTasks).then((results) => {
        for (const r of results) {
          if (r.status === "rejected") {
            console.error("[AuditLog] Failed to record tenant update:", r.reason);
          }
        }
      });
    }

    return mapTenantRow(updated as Record<string, unknown>);
  }

  async deleteTenant(actor: SessionProfile, tenantId: string): Promise<void> {
    const admin = createSupabaseAdminClient();
    const { data: tenant, error } = await admin
      .from("tenants")
      .select("id, business_name, subdomain, is_demo")
      .eq("id", tenantId)
      .maybeSingle();

    if (error) throw mapDatabaseError(error, "Failed to load tenant.");
    if (!tenant) throw notFound("Tenant not found.");
    if (tenant.is_demo) {
      throw forbidden("Read-only demo tenants cannot be deleted.");
    }

    const { data: profiles } = await admin
      .from("profiles")
      .select("id")
      .eq("tenant_id", tenantId);

    // Clean up storage objects under <tenant_id>/
    const { data: objects } = await admin.storage
      .from(MEDIA_BUCKET)
      .list(tenantId, { limit: 100 });
    if (objects && objects.length > 0) {
      for (const obj of objects) {
        if (!obj.id) {
          const { data: nested } = await admin.storage
            .from(MEDIA_BUCKET)
            .list(`${tenantId}/${obj.name}`, { limit: 500 });
          const nestedPaths = (nested ?? []).map((n) => `${tenantId}/${obj.name}/${n.name}`);
          if (nestedPaths.length > 0) {
            await admin.storage.from(MEDIA_BUCKET).remove(nestedPaths);
          }
        } else {
          await admin.storage.from(MEDIA_BUCKET).remove([`${tenantId}/${obj.name}`]);
        }
      }
    }

    const { error: delErr } = await admin.from("tenants").delete().eq("id", tenantId);
    if (delErr) throw mapDatabaseError(delErr, "Failed to delete tenant.");

    for (const p of profiles ?? []) {
      await admin.auth.admin.deleteUser(p.id);
    }

    await this.writeAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      tenantId: null,
      tenantLabel: `${tenant.business_name} (${tenant.subdomain})`,
      action: "Tenant deleted",
    });
  }

  async setTenantFeatureOverride(
    actor: SessionProfile,
    tenantId: string,
    featureKey: string,
    enabled: boolean | null
  ): Promise<Record<string, boolean>> {
    const supabase = await createSupabaseServerClient();
    const { data: tenant } = await supabase
      .from("tenants")
      .select("id, business_name, subdomain")
      .eq("id", tenantId)
      .maybeSingle();
    if (!tenant) throw notFound("Tenant not found.");

    if (enabled === null) {
      const { error } = await supabase
        .from("tenant_feature_overrides")
        .delete()
        .eq("tenant_id", tenantId)
        .eq("feature_key", featureKey);
      if (error) throw mapDatabaseError(error, "Failed to reset feature override.");
    } else {
      const { error } = await supabase.from("tenant_feature_overrides").upsert(
        {
          tenant_id: tenantId,
          feature_key: featureKey,
          enabled,
          updated_by: actor.id,
        },
        { onConflict: "tenant_id,feature_key" }
      );
      if (error) throw mapDatabaseError(error, "Failed to save feature override.");
    }

    await this.writeAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      tenantId,
      tenantLabel: `${tenant.business_name} (${tenant.subdomain})`,
      action: "Feature override updated",
      metadata: {
        featureKey,
        value: enabled === null ? "tier_default" : enabled ? "enabled" : "disabled",
      },
    });

    const { data: rows } = await supabase
      .from("tenant_feature_overrides")
      .select("feature_key, enabled")
      .eq("tenant_id", tenantId);

    const overrides: Record<string, boolean> = {};
    for (const row of rows ?? []) {
      overrides[row.feature_key] = Boolean(row.enabled);
    }
    return overrides;
  }

  async resetTenantPassword(
    actor: SessionProfile,
    tenantId: string
  ): Promise<{ email: string; temporaryPassword: string }> {
    const admin = createSupabaseAdminClient();
    const { data: profile } = await admin
      .from("profiles")
      .select("id, email, tenants(business_name, subdomain)")
      .eq("tenant_id", tenantId)
      .eq("role", "tenant_admin")
      .maybeSingle();

    if (!profile) throw notFound("Tenant admin account not found.");

    const temporaryPassword = generateTemporaryPassword(14);
    const { error: authErr } = await admin.auth.admin.updateUserById(profile.id, {
      password: temporaryPassword,
    });
    if (authErr) throw mapDatabaseError(authErr, "Failed to reset password.");

    await admin
      .from("profiles")
      .update({ must_change_password: true })
      .eq("id", profile.id);

    const tenantJoin = profile.tenants as
      | { business_name?: string; subdomain?: string }
      | Array<{ business_name?: string; subdomain?: string }>
      | null;
    const tObj = Array.isArray(tenantJoin) ? tenantJoin[0] : tenantJoin;

    await this.writeAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      tenantId,
      tenantLabel: `${tObj?.business_name ?? "Tenant"} (${tObj?.subdomain ?? ""})`,
      action: "Tenant password reset",
    });

    return { email: String(profile.email), temporaryPassword };
  }

  async listPayments(filters: PaymentListFilters): Promise<PaymentRecord[]> {
    const supabase = await createSupabaseServerClient();
    let query = supabase
      .from("payments")
      .select("*, tenants(business_name, subdomain)")
      .order("paid_at", { ascending: false })
      .order("created_at", { ascending: false });

    if (filters.tenantId) query = query.eq("tenant_id", filters.tenantId);
    if (filters.mode) query = query.eq("payment_mode", filters.mode);
    if (filters.from) query = query.gte("paid_at", filters.from);
    if (filters.to) query = query.lte("paid_at", filters.to);

    const { data, error } = await query.limit(200);
    if (error) throw mapDatabaseError(error, "Failed to load payments.");
    return (data ?? []).map(mapPaymentRow);
  }

  async recordPayment(input: RecordPaymentPayload) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("record_tenant_payment", {
      p_tenant_id: input.tenantId,
      p_amount_inr: input.amountInr,
      p_payment_mode: input.mode,
      p_extend_days: input.extendDays,
      p_period_label: input.periodLabel,
      p_paid_at: input.paidAt ?? new Date().toISOString().slice(0, 10),
      p_notes: input.notes ?? "",
    });

    if (error || !data) {
      throw mapDatabaseError(error, "Failed to record payment.");
    }

    return data as {
      payment: PaymentRecord;
      tenant: {
        id: string;
        status: string;
        trialEndsOn: string | null;
        subscriptionEndsOn: string;
      };
    };
  }

  async listDemoLeads(): Promise<DemoLeadRecord[]> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("demo_leads")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw mapDatabaseError(error, "Failed to load demo leads.");
    return (data ?? []).map(mapDemoLeadRow);
  }

  async updateDemoLead(
    actor: SessionProfile,
    id: string,
    input: UpdateLeadPayload
  ): Promise<DemoLeadRecord> {
    const supabase = await createSupabaseServerClient();
    const { data: existing, error: fErr } = await supabase
      .from("demo_leads")
      .select("id, name, business_name, status")
      .eq("id", id)
      .maybeSingle();

    if (fErr) throw mapDatabaseError(fErr, "Failed to load lead.");
    if (!existing) throw notFound("Lead not found.");

    const patch: Record<string, unknown> = {
      handled_by: actor.id,
      handled_by_name: actor.name,
    };
    if (input.status !== undefined) patch.status = input.status;
    if (input.notes !== undefined) patch.notes = input.notes;
    if (input.followUpOn !== undefined) patch.follow_up_on = input.followUpOn;
    if (input.convertedTenantId !== undefined) {
      patch.converted_tenant_id = input.convertedTenantId;
    }

    const { data, error } = await supabase
      .from("demo_leads")
      .update(patch)
      .eq("id", id)
      .select("*")
      .single();

    if (error || !data) {
      throw mapDatabaseError(error, "Failed to update lead.");
    }

    if (input.status && input.status !== existing.status) {
      const label = existing.business_name
        ? `${existing.business_name} (${existing.name})`
        : existing.name;
      await this.writeAuditLog({
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        tenantId: input.convertedTenantId ?? null,
        tenantLabel: `Lead: ${label}`,
        action: `Lead marked ${input.status}`,
        metadata: {
          previous: existing.status,
          next: input.status,
          leadId: id,
        },
      });
    }

    return mapDemoLeadRow(data);
  }

  async deleteDemoLead(actor: SessionProfile, id: string): Promise<void> {
    const supabase = await createSupabaseServerClient();
    const { data: existing, error: fErr } = await supabase
      .from("demo_leads")
      .select("id, name, business_name, phone")
      .eq("id", id)
      .maybeSingle();

    if (fErr) throw mapDatabaseError(fErr, "Failed to load lead.");
    if (!existing) throw notFound("Lead not found.");

    const { error } = await supabase.from("demo_leads").delete().eq("id", id);
    if (error) throw mapDatabaseError(error, "Failed to delete lead.");

    const label = existing.business_name
      ? `${existing.business_name} (${existing.name})`
      : existing.name;
    await this.writeAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      tenantId: null,
      tenantLabel: `Lead: ${label}`,
      action: "Lead deleted",
      metadata: { phone: existing.phone },
    });
  }

  async updateTierFeature(
    actor: SessionProfile,
    planTier: PlanTier,
    featureKey: string,
    enabled: boolean
  ): Promise<TierFeatureMatrix> {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.from("tier_features").upsert(
      { plan_tier: planTier, feature_key: featureKey, enabled },
      { onConflict: "plan_tier,feature_key" }
    );
    if (error) throw mapDatabaseError(error, "Failed to update tier feature.");

    await this.writeAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      tenantId: null,
      tenantLabel: `Tier: ${planTier}`,
      action: "Tier feature flag updated",
      metadata: { featureKey, enabled },
    });

    const { data } = await supabase
      .from("tier_features")
      .select("plan_tier, feature_key, enabled");
    return buildTierMatrix(data ?? []);
  }

  async getSectionCatalogMatrix(): Promise<SectionCatalogMatrixData> {
    const supabase = await createSupabaseServerClient();
    const [btRes, defRes, mapRes] = await Promise.all([
      supabase
        .from("business_types")
        .select("id, key, name")
        .eq("is_active", true)
        .order("sort_order"),
      supabase
        .from("section_definitions")
        .select("*")
        .order("default_position"),
      supabase
        .from("business_type_sections")
        .select("*, business_types(key)")
        .order("default_position"),
    ]);

    if (btRes.error) throw mapDatabaseError(btRes.error, "Failed to load business types.");
    if (defRes.error) throw mapDatabaseError(defRes.error, "Failed to load section definitions.");
    if (mapRes.error) throw mapDatabaseError(mapRes.error, "Failed to load section mappings.");

    return {
      businessTypes: (btRes.data ?? []).map((b) => ({
        id: String(b.id),
        key: String(b.key),
        name: String(b.name),
      })),
      definitions: (defRes.data ?? []).map((d) => ({
        key: String(d.key),
        name: String(d.name),
        description: String(d.description ?? ""),
        scope: d.scope === "niche" ? "niche" : "core",
        requiredFeatureKey: d.required_feature_key ? String(d.required_feature_key) : null,
        isRequired: Boolean(d.is_required),
        isReorderable: Boolean(d.is_reorderable),
        positionLock: d.position_lock === "top" || d.position_lock === "bottom" ? d.position_lock : null,
        defaultPosition: Number(d.default_position ?? 50),
        isActive: Boolean(d.is_active),
      })),
      mappings: (mapRes.data ?? []).map((m) => {
        const btJoin = m.business_types as { key?: string } | Array<{ key?: string }> | null;
        const btKey = Array.isArray(btJoin) ? btJoin[0]?.key ?? "" : btJoin?.key ?? "";
        return {
          businessTypeKey: btKey,
          sectionKey: String(m.section_key),
          enabled: Boolean(m.enabled),
          defaultEnabled: Boolean(m.default_enabled),
          defaultPosition: Number(m.default_position ?? 50),
          labelOverride: m.label_override ? String(m.label_override) : null,
          descriptionOverride: m.description_override ? String(m.description_override) : null,
          defaultSettings: (m.default_settings ?? {}) as Record<string, unknown>,
        };
      }),
    };
  }

  async upsertBusinessTypeSection(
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
  ): Promise<SectionCatalogMatrixData> {
    const supabase = await createSupabaseServerClient();
    const [btRes, defRes] = await Promise.all([
      supabase
        .from("business_types")
        .select("id, name")
        .eq("key", input.businessTypeKey)
        .maybeSingle(),
      supabase
        .from("section_definitions")
        .select("key, is_required, default_position")
        .eq("key", input.sectionKey)
        .maybeSingle(),
    ]);

    if (!btRes.data) throw notFound("Business type not found.");
    if (!defRes.data) throw notFound("Section definition not found.");
    if (defRes.data.is_required && !input.enabled) {
      throw badRequest(`"${input.sectionKey}" is required and cannot be removed.`);
    }

    const { data: existing } = await supabase
      .from("business_type_sections")
      .select("*")
      .eq("business_type_id", btRes.data.id)
      .eq("section_key", input.sectionKey)
      .maybeSingle();

    const row = {
      business_type_id: btRes.data.id,
      section_key: input.sectionKey,
      enabled: input.enabled,
      default_enabled:
        input.defaultEnabled ?? (existing ? Boolean(existing.default_enabled) : true),
      default_position:
        input.defaultPosition ??
        (existing ? Number(existing.default_position) : Number(defRes.data.default_position ?? 50)),
      label_override:
        input.labelOverride !== undefined
          ? input.labelOverride
          : existing?.label_override ?? null,
      description_override:
        input.descriptionOverride !== undefined
          ? input.descriptionOverride
          : existing?.description_override ?? null,
      default_settings:
        input.defaultSettings !== undefined
          ? input.defaultSettings
          : (existing?.default_settings ?? {}),
    };

    const { error } = await supabase
      .from("business_type_sections")
      .upsert(row, { onConflict: "business_type_id,section_key" });
    if (error) throw mapDatabaseError(error, "Failed to save section mapping.");

    await this.writeAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      tenantId: null,
      tenantLabel: `Business Type: ${btRes.data.name}`,
      action: input.enabled
        ? `Section "${input.sectionKey}" enabled`
        : `Section "${input.sectionKey}" removed`,
      metadata: {
        businessType: input.businessTypeKey,
        sectionKey: input.sectionKey,
        defaultEnabled: row.default_enabled,
        labelOverride: row.label_override,
      },
    });

    return this.getSectionCatalogMatrix();
  }

  async reorderBusinessTypeSections(
    actor: SessionProfile,
    businessTypeKey: string,
    orderedSectionKeys: string[]
  ): Promise<SectionCatalogMatrixData> {
    const supabase = await createSupabaseServerClient();
    const { data: bt } = await supabase
      .from("business_types")
      .select("id, name")
      .eq("key", businessTypeKey)
      .maybeSingle();
    if (!bt) throw notFound("Business type not found.");

    await Promise.all(
      orderedSectionKeys.map((sectionKey, idx) =>
        supabase
          .from("business_type_sections")
          .update({ default_position: (idx + 1) * 10 })
          .eq("business_type_id", bt.id)
          .eq("section_key", sectionKey)
      )
    );

    await this.writeAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      tenantId: null,
      tenantLabel: `Business Type: ${bt.name}`,
      action: "Business type sections reordered",
      metadata: { order: orderedSectionKeys.join(" → ") },
    });

    return this.getSectionCatalogMatrix();
  }

  async listStaff(): Promise<StaffMemberRecord[]> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, active, last_login_at, created_at")
      .in("role", ["superuser", "support"])
      .order("created_at", { ascending: true });

    if (error) throw mapDatabaseError(error, "Failed to load staff.");
    return (data ?? []).map(mapStaffRow);
  }

  async createStaff(
    actor: SessionProfile,
    input: { name: string; email: string; role: AdminRole }
  ): Promise<{ member: StaffMemberRecord; temporaryPassword: string }> {
    const admin = createSupabaseAdminClient();
    const temporaryPassword = generateTemporaryPassword(14);

    const { data: authData, error: authErr } = await admin.auth.admin.createUser({
      email: input.email,
      password: temporaryPassword,
      email_confirm: true,
    });

    if (authErr || !authData.user) {
      const msg = authErr?.message ?? "Failed to create staff user.";
      if (/already|exists|registered/i.test(msg)) {
        throw conflict("An account with this email already exists.");
      }
      throw new AppError(400, "BAD_REQUEST", msg);
    }

    try {
      const { data: profile, error: pErr } = await admin
        .from("profiles")
        .insert({
          id: authData.user.id,
          full_name: input.name,
          email: input.email,
          role: input.role,
          tenant_id: null,
          must_change_password: true,
          active: true,
        })
        .select("*")
        .single();

      if (pErr || !profile) {
        throw mapDatabaseError(pErr, "Failed to create staff profile.");
      }

      await this.writeAuditLog({
        actorId: actor.id,
        actorName: actor.name,
        actorRole: actor.role,
        tenantId: null,
        tenantLabel: "Platform Staff",
        action: "Staff account added",
        metadata: { email: input.email, role: input.role },
      });

      return { member: mapStaffRow(profile), temporaryPassword };
    } catch (err) {
      await admin.auth.admin.deleteUser(authData.user.id);
      throw err;
    }
  }

  async updateStaff(
    actor: SessionProfile,
    staffId: string,
    input: UpdateStaffPayload
  ): Promise<StaffMemberRecord> {
    if (staffId === actor.id && input.active === false) {
      throw badRequest("You cannot deactivate your own account.");
    }

    const supabase = await createSupabaseServerClient();
    const patch: Record<string, unknown> = {};
    if (input.fullName !== undefined) patch.full_name = input.fullName;
    if (input.role !== undefined) patch.role = input.role;
    if (input.active !== undefined) patch.active = input.active;

    const { data, error } = await supabase
      .from("profiles")
      .update(patch)
      .eq("id", staffId)
      .in("role", ["superuser", "support"])
      .select("*")
      .single();

    if (error || !data) {
      throw mapDatabaseError(error, "Failed to update staff account.");
    }

    await this.writeAuditLog({
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      tenantId: null,
      tenantLabel: "Platform Staff",
      action:
        input.active === false
          ? "Staff account disabled"
          : input.active === true
            ? "Staff account reactivated"
            : "Staff account updated",
      metadata: { email: data.email, role: data.role },
    });

    return mapStaffRow(data);
  }

  async listAuditLogs(
    filters: AuditListFilters
  ): Promise<{ items: AuditLogEntry[]; total: number }> {
    const supabase = await createSupabaseServerClient();
    const from = (filters.page - 1) * filters.pageSize;
    const to = from + filters.pageSize - 1;

    let query = supabase
      .from("audit_log")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false });

    if (filters.tenantId) query = query.eq("tenant_id", filters.tenantId);
    if (filters.actorRole) query = query.eq("actor_role", filters.actorRole);
    if (filters.q) {
      const safeQ = filters.q.replace(/[%_,]/g, "");
      query = query.or(
        `action.ilike.%${safeQ}%,tenant_label.ilike.%${safeQ}%,actor_name.ilike.%${safeQ}%`
      );
    }

    const { data, error, count } = await query.range(from, to);
    if (error) throw mapDatabaseError(error, "Failed to load audit log.");
    return {
      items: (data ?? []).map(mapAuditLogRow),
      total: count ?? 0,
    };
  }

  // ---------------------------------------------------------------------------
  // Tenant Admin Workspace & Content
  // ---------------------------------------------------------------------------

  async getTenantEffectiveFeatures(
    tenantId: string
  ): Promise<Record<string, boolean>> {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("tenant_effective_features")
      .select("feature_key, enabled")
      .eq("tenant_id", tenantId);

    if (error) throw mapDatabaseError(error, "Failed to resolve tenant features.");

    const map: Record<string, boolean> = {};
    for (const row of data ?? []) {
      map[String(row.feature_key)] = Boolean(row.enabled);
    }
    return map;
  }

  async getTenantWorkspace(tenantId: string): Promise<TenantWorkspaceResponse> {
    const admin = createSupabaseAdminClient();
    const { data: tenant, error } = await admin
      .from("tenants")
      .select(TENANT_SELECT)
      .eq("id", tenantId)
      .maybeSingle();

    if (error) throw mapDatabaseError(error, "Failed to load tenant workspace.");
    if (!tenant) throw notFound("Tenant workspace not found.");

    const btId = String(tenant.business_type_id);
    const [
      sectionDefsRes,
      btSectionsRes,
      sectionsRes,
      slidesRes,
      catRes,
      hlRes,
      reqRes,
      schedRes,
      teamRes,
      galleryRes,
      revRes,
      aboutRes,
      faqRes,
      branchRes,
      payRes,
      profRes,
      effectiveFeatures,
    ] = await Promise.all([
      admin.from("section_definitions").select("*").eq("is_active", true).order("default_position"),
      admin.from("business_type_sections").select("*").eq("business_type_id", btId).order("default_position"),
      admin.from("tenant_sections").select("*").eq("tenant_id", tenantId).order("position"),
      admin.from("slides").select("*").eq("tenant_id", tenantId).order("position"),
      admin.from("catalogue_items").select("*").eq("tenant_id", tenantId).order("position"),
      admin.from("highlights").select("*").eq("tenant_id", tenantId).order("position"),
      admin.from("requests").select("*").eq("tenant_id", tenantId).order("created_at", { ascending: false }).limit(200),
      admin.from("schedule_entries").select("*").eq("tenant_id", tenantId).order("position"),
      admin.from("team_members").select("*").eq("tenant_id", tenantId).order("position"),
      admin.from("gallery_items").select("*").eq("tenant_id", tenantId).order("position"),
      admin.from("reviews").select("*").eq("tenant_id", tenantId).order("created_at", { ascending: false }),
      admin.from("about_blocks").select("*").eq("tenant_id", tenantId).order("position"),
      admin.from("faqs").select("*").eq("tenant_id", tenantId).order("position"),
      admin.from("branches").select("*").eq("tenant_id", tenantId).order("position"),
      admin.from("payments").select("amount_inr, paid_at, payment_mode").eq("tenant_id", tenantId).order("paid_at", { ascending: false }).limit(1),
      admin.from("profiles").select("must_change_password").eq("tenant_id", tenantId).eq("role", "tenant_admin").maybeSingle(),
      this.getTenantEffectiveFeatures(tenantId),
    ]);

    const btJoin = tenant.business_types as { key?: string } | Array<{ key?: string }> | null;
    const btKey = Array.isArray(btJoin) ? btJoin[0]?.key ?? "bakery" : btJoin?.key ?? "bakery";
    const thJoin = tenant.themes as { slug?: string } | Array<{ slug?: string }> | null;
    const themeSlug = Array.isArray(thJoin) ? thJoin[0]?.slug ?? "" : thJoin?.slug ?? "";

    const slides = (slidesRes.data ?? []).map(mapSlideRow);
    const branches = (branchRes.data ?? []).map(mapBranchRow);
    const primaryBranch = branches.find((b) => b.isPrimary) ?? branches[0];
    const galleryRows = (galleryRes.data ?? []) as Array<Record<string, unknown>>;
    const lastPay = payRes.data?.[0];
    const seoObj = (tenant.seo ?? {}) as Record<string, unknown>;

    const sectionDefinitions: SectionDefinitionRecord[] = (sectionDefsRes.data ?? []).map((d) => ({
      key: String(d.key),
      name: String(d.name),
      description: String(d.description ?? ""),
      scope: d.scope === "niche" ? "niche" : "core",
      requiredFeatureKey: d.required_feature_key ? String(d.required_feature_key) : null,
      isRequired: Boolean(d.is_required),
      isReorderable: Boolean(d.is_reorderable),
      positionLock: d.position_lock === "top" || d.position_lock === "bottom" ? d.position_lock : null,
      defaultPosition: Number(d.default_position ?? 50),
      isActive: Boolean(d.is_active),
    }));

    const businessTypeSections: BusinessTypeSectionRecord[] = (btSectionsRes.data ?? []).map((b) => ({
      businessTypeKey: btKey,
      sectionKey: String(b.section_key),
      enabled: Boolean(b.enabled),
      defaultEnabled: Boolean(b.default_enabled),
      defaultPosition: Number(b.default_position ?? 50),
      labelOverride: b.label_override ? String(b.label_override) : null,
      descriptionOverride: b.description_override ? String(b.description_override) : null,
      defaultSettings: (b.default_settings ?? {}) as Record<string, unknown>,
    }));

    return {
      id: String(tenant.id),
      businessName: String(tenant.business_name),
      ownerName: String(tenant.owner_name),
      email: String(tenant.owner_email),
      subdomain: String(tenant.subdomain),
      businessType: btKey as TenantWorkspaceResponse["businessType"],
      themeSlug,
      planTier: String(tenant.plan_tier) as PlanTier,
      status: tenant.status === "trial" ? "trial" : "active",
      expiresOn: String(tenant.subscription_ends_on),
      lastPaymentLabel: lastPay
        ? `₹${Number(lastPay.amount_inr).toLocaleString("en-IN")} · ${lastPay.payment_mode} · ${lastPay.paid_at}`
        : "No payment recorded yet",
      mustChangePassword: Boolean(profRes.data?.must_change_password),
      slideshowIntervalSec: Number(tenant.slideshow_interval_sec ?? 5),
      announcement: String(tenant.announcement_text ?? ""),
      announcementEnabled: Boolean(tenant.announcement_enabled),
      logoText: String(tenant.logo_text ?? tenant.business_name),
      primaryLogoUrl: tenant.primary_logo_url ? String(tenant.primary_logo_url) : null,
      headerLogoUrl: tenant.header_logo_url ? String(tenant.header_logo_url) : null,
      faviconUrl: tenant.favicon_url ? String(tenant.favicon_url) : null,
      googlePlaceId: String(tenant.google_place_id ?? ""),
      googleConnected: Boolean(tenant.google_connected),
      seoDescription: typeof seoObj.description === "string" ? seoObj.description : "",
      primaryBranchId: primaryBranch?.id ?? null,
      adminLocale: String(tenant.admin_locale ?? "en") as "en" | "ta" | "hi" | "kn" | "ml" | "te",
      adminTourCompletedAt: tenant.admin_tour_completed_at
        ? String(tenant.admin_tour_completed_at)
        : null,
      contact: {
        address: primaryBranch?.address ?? "",
        primaryPhone: primaryBranch?.phone ?? String(tenant.owner_phone ?? ""),
        secondaryPhone: primaryBranch?.secondaryPhone ?? "",
        email: primaryBranch?.email ?? String(tenant.owner_email ?? ""),
        whatsappNumber: primaryBranch?.whatsappNumber ?? String(tenant.owner_phone ?? ""),
        facebook: primaryBranch?.socialLinks?.facebook ?? "",
        instagram: primaryBranch?.socialLinks?.instagram ?? "",
        youtube: primaryBranch?.socialLinks?.youtube ?? "",
        orderCutoffNote: primaryBranch?.orderCutoffNote ?? "",
      },
      branches,
      sections: (sectionsRes.data ?? []).map(mapSectionRow),
      sectionDefinitions,
      businessTypeSections,
      desktopSlides: slides.filter((s) => s.device === "desktop"),
      mobileSlides: slides.filter((s) => s.device === "mobile"),
      catalogue: (catRes.data ?? []).map(mapCatalogueItemRow),
      highlights: (hlRes.data ?? []).map(mapHighlightRow),
      requests: (reqRes.data ?? []).map(mapRequestRow),
      schedule: (schedRes.data ?? []).map(mapScheduleRow),
      team: (teamRes.data ?? []).map(mapTeamRow),
      photos: galleryRows.filter((g) => g.kind === "photo").map(mapGalleryPhotoRow),
      videos: galleryRows.filter((g) => g.kind === "video").map(mapVideoRow),
      reviews: (revRes.data ?? []).map(mapReviewRow),
      aboutBlocks: (aboutRes.data ?? []).map(mapAboutBlockRow),
      faqs: (faqRes.data ?? []).map(mapFaqRow),
      effectiveFeatures,
      storageUsedBytes: Number(tenant.storage_used_bytes ?? 0),
      storageLimitMb: Number(tenant.storage_limit_mb ?? 250),
    };
  }

  async updateTenantSettings(
    tenantId: string,
    patch: Record<string, unknown>
  ): Promise<Record<string, unknown>> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("tenants")
      .update(patch)
      .eq("id", tenantId)
      .select(
        "business_name, announcement_text, announcement_enabled, slideshow_interval_sec, logo_text, primary_logo_url, header_logo_url, favicon_url, google_place_id, google_connected, seo"
      )
      .single();

    if (error || !data) {
      throw mapDatabaseError(error, "Failed to save settings.");
    }
    return data as Record<string, unknown>;
  }

  async replaceTenantSections(
    tenantId: string,
    sections: Array<{
      sectionKey: string;
      title: string;
      description: string;
      position: number;
      enabled: boolean;
      settings: Record<string, unknown>;
    }>
  ) {
    const supabase = await createSupabaseServerClient();
    const rows = sections.map((s) => ({
      tenant_id: tenantId,
      section_key: s.sectionKey,
      title: s.title,
      description: s.description,
      position: s.position,
      enabled: s.enabled,
      settings: s.settings ?? {},
    }));

    const { data, error } = await supabase
      .from("tenant_sections")
      .upsert(rows, { onConflict: "tenant_id,section_key" })
      .select("*")
      .order("position");

    if (error) throw mapDatabaseError(error, "Failed to save sections.");
    return (data ?? []).map(mapSectionRow);
  }

  async listContentRows(
    tenantId: string,
    table: string,
    options?: { status?: string; orderBy?: string; ascending?: boolean }
  ): Promise<Record<string, unknown>[]> {
    const supabase = await createSupabaseServerClient();
    let query = supabase.from(table).select("*").eq("tenant_id", tenantId);
    if (options?.status) query = query.eq("status", options.status);
    if (options?.orderBy) {
      query = query.order(options.orderBy, {
        ascending: options.ascending ?? true,
      });
    }
    const { data, error } = await query;
    if (error) throw mapDatabaseError(error, `Failed to load ${table}.`);
    return (data ?? []) as Record<string, unknown>[];
  }

  async createContentRow(
    tenantId: string,
    table: string,
    values: Record<string, unknown>
  ): Promise<Record<string, unknown>> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from(table)
      .insert({ ...values, tenant_id: tenantId })
      .select("*")
      .single();

    if (error || !data) {
      throw mapDatabaseError(error, `Failed to create ${table} item.`);
    }
    return data as Record<string, unknown>;
  }

  async updateContentRow(
    tenantId: string,
    table: string,
    id: string,
    patch: Record<string, unknown>
  ): Promise<Record<string, unknown>> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from(table)
      .update(patch)
      .eq("id", id)
      .eq("tenant_id", tenantId)
      .select("*")
      .maybeSingle();

    if (error) throw mapDatabaseError(error, `Failed to update ${table} item.`);
    if (!data) throw notFound("Item not found.");
    return data as Record<string, unknown>;
  }

  async deleteContentRow(
    tenantId: string,
    table: string,
    id: string
  ): Promise<void> {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from(table)
      .delete()
      .eq("id", id)
      .eq("tenant_id", tenantId)
      .select("id")
      .maybeSingle();

    if (error) throw mapDatabaseError(error, `Failed to delete ${table} item.`);
    if (!data) throw notFound("Item not found.");
  }

  async ensureCatalogueCategory(
    tenantId: string,
    categoryName: string
  ): Promise<{ id: string; name: string }> {
    const cleanName = categoryName.trim() || "General";
    const slug = slugifyCategory(cleanName);
    const supabase = await createSupabaseServerClient();

    const { data: existing } = await supabase
      .from("catalogue_categories")
      .select("id, name")
      .eq("tenant_id", tenantId)
      .eq("slug", slug)
      .maybeSingle();

    if (existing) return { id: String(existing.id), name: String(existing.name) };

    const { data: created, error } = await supabase
      .from("catalogue_categories")
      .insert({ tenant_id: tenantId, name: cleanName, slug })
      .select("id, name")
      .single();

    if (error || !created) {
      throw mapDatabaseError(error, "Failed to create catalogue category.");
    }
    return { id: String(created.id), name: String(created.name) };
  }

  async countBranches(tenantId: string): Promise<number> {
    const supabase = await createSupabaseServerClient();
    const { count, error } = await supabase
      .from("branches")
      .select("id", { count: "exact", head: true })
      .eq("tenant_id", tenantId);
    if (error) throw mapDatabaseError(error, "Failed to count branches.");
    return count ?? 0;
  }

  // ---------------------------------------------------------------------------
  // Media Storage (bucket `tenant-media`, scoped `<tenant_id>/<folder>/<uuid>.ext`)
  // ---------------------------------------------------------------------------

  async uploadTenantMedia(
    tenantId: string,
    folder: string,
    file: File
  ): Promise<UploadedMediaResult> {
    if (file.size <= 0) {
      throw badRequest("Uploaded file is empty.");
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      throw payloadTooLarge("Image must be 5 MB or smaller.");
    }

    // Security: verify REAL file magic bytes (never trust client file.type or extension).
    // Explicitly blocks SVG/HTML/XML scripts and spoofed MIME types.
    const bytes = new Uint8Array(await file.arrayBuffer());
    const detected = detectImageMagicType(bytes);
    if (!detected) {
      throw badRequest(
        "Invalid image file. Only genuine JPEG, PNG, WebP, and GIF images are allowed (SVG is blocked)."
      );
    }

    const admin = createSupabaseAdminClient();
    const { data: tenant, error: tErr } = await admin
      .from("tenants")
      .select("storage_used_bytes, storage_limit_mb")
      .eq("id", tenantId)
      .single();

    if (tErr || !tenant) throw notFound("Tenant not found.");

    const usedBytes = Number(tenant.storage_used_bytes ?? 0);
    const limitBytes = Number(tenant.storage_limit_mb ?? 250) * 1024 * 1024;
    if (usedBytes + file.size > limitBytes) {
      throw payloadTooLarge(
        `Storage limit reached (${tenant.storage_limit_mb} MB). Delete old images or upgrade plan.`
      );
    }

    const objectPath = `${tenantId}/${folder}/${randomUUID()}.${detected.ext}`;

    const { error: uploadErr } = await admin.storage
      .from(MEDIA_BUCKET)
      .upload(objectPath, bytes, {
        contentType: detected.mime,
        upsert: false,
      });

    if (uploadErr) {
      throw new AppError(500, "INTERNAL_ERROR", "Failed to store uploaded file.");
    }

    const { data: publicData } = admin.storage
      .from(MEDIA_BUCKET)
      .getPublicUrl(objectPath);

    const nextUsed = usedBytes + file.size;
    await admin
      .from("tenants")
      .update({ storage_used_bytes: nextUsed })
      .eq("id", tenantId);

    return {
      path: objectPath,
      publicUrl: publicData.publicUrl,
      sizeBytes: file.size,
      storageUsedBytes: nextUsed,
    };
  }

  async deleteTenantMedia(tenantId: string, objectPath: string): Promise<void> {
    const safePath = validateTenantMediaPath(tenantId, objectPath);

    const admin = createSupabaseAdminClient();
    const parts = safePath.split("/");
    const fileName = parts.pop() ?? "";
    const folderPath = parts.join("/");

    const { data: list } = await admin.storage
      .from(MEDIA_BUCKET)
      .list(folderPath, { search: fileName });
    const meta = list?.find((item) => item.name === fileName);
    const sizeBytes = Number((meta?.metadata as { size?: number } | undefined)?.size ?? 0);

    const { error } = await admin.storage.from(MEDIA_BUCKET).remove([objectPath]);
    if (error) throw new AppError(500, "INTERNAL_ERROR", "Failed to delete media.");

    if (sizeBytes > 0) {
      const { data: tenant } = await admin
        .from("tenants")
        .select("storage_used_bytes")
        .eq("id", tenantId)
        .maybeSingle();
      const nextUsed = Math.max(0, Number(tenant?.storage_used_bytes ?? 0) - sizeBytes);
      await admin
        .from("tenants")
        .update({ storage_used_bytes: nextUsed })
        .eq("id", tenantId);
    }
  }
}

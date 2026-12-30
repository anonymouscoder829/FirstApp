import "server-only";

import { z } from "zod";
import { badRequest } from "@/lib/api/errors";
import {
  createAboutBlockSchema,
  createBranchSchema,
  createCatalogueItemSchema,
  createFaqSchema,
  createGalleryItemSchema,
  createHighlightSchema,
  createReviewSchema,
  createScheduleSchema,
  createSlideSchema,
  createTeamMemberSchema,
  updateAboutBlockSchema,
  updateBranchSchema,
  updateCatalogueItemSchema,
  updateFaqSchema,
  updateGalleryItemSchema,
  updateHighlightSchema,
  updateRequestSchema,
  updateReviewSchema,
  updateScheduleSchema,
  updateSlideSchema,
  updateTeamMemberSchema,
} from "@/lib/api/schemas/tenant";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getBackend } from "@/server/db";
import {
  mapAboutBlockRow,
  mapBranchRow,
  mapCatalogueItemRow,
  mapFaqRow,
  mapGalleryPhotoRow,
  mapHighlightRow,
  mapRequestRow,
  mapReviewRow,
  mapScheduleRow,
  mapSlideRow,
  mapTeamRow,
  mapVideoRow,
} from "@/server/db/supabase/mappers";
import {
  assertTenantFeature,
  createTenantCrudHandlers,
} from "./tenant-crud";

export const slidesHandlers = createTenantCrudHandlers({
  table: "slides",
  sectionKey: "hero",
  createSchema: createSlideSchema,
  updateSchema: updateSlideSchema,
  orderBy: "position",
  toDbCreate: (d) => ({
    device: d.device,
    eyebrow: d.eyebrow,
    title: d.title,
    subtitle: d.subtitle,
    cta_label: d.ctaLabel,
    gradient: d.gradient,
    image_url: d.imageUrl ?? null,
    position: d.position,
    enabled: d.enabled,
  }),
  toDbUpdate: (d) => ({
    ...(d.device !== undefined ? { device: d.device } : {}),
    ...(d.eyebrow !== undefined ? { eyebrow: d.eyebrow } : {}),
    ...(d.title !== undefined ? { title: d.title } : {}),
    ...(d.subtitle !== undefined ? { subtitle: d.subtitle } : {}),
    ...(d.ctaLabel !== undefined ? { cta_label: d.ctaLabel } : {}),
    ...(d.gradient !== undefined ? { gradient: d.gradient } : {}),
    ...(d.imageUrl !== undefined ? { image_url: d.imageUrl } : {}),
    ...(d.position !== undefined ? { position: d.position } : {}),
    ...(d.enabled !== undefined ? { enabled: d.enabled } : {}),
  }),
  mapRow: mapSlideRow,
});

export const catalogueHandlers = createTenantCrudHandlers({
  table: "catalogue_items",
  sectionKey: "catalogue",
  createSchema: createCatalogueItemSchema,
  updateSchema: updateCatalogueItemSchema,
  orderBy: "position",
  toDbCreate: async (d, tenantId) => {
    const cat = await getBackend().ensureCatalogueCategory(
      tenantId,
      d.category ?? "General"
    );
    return {
      category_id: cat.id,
      category_name: cat.name,
      name: d.name,
      price_display: d.price,
      price_numeric: d.priceNumeric ?? null,
      description: d.description,
      badge: d.badge ?? null,
      image_url: d.imageUrl ?? null,
      tags: d.tags,
      attributes: d.attributes,
      available: d.available,
      position: d.position,
    };
  },
  toDbUpdate: async (d, tenantId) => {
    const patch: Record<string, unknown> = {};
    if (d.category !== undefined) {
      const cat = await getBackend().ensureCatalogueCategory(tenantId, d.category);
      patch.category_id = cat.id;
      patch.category_name = cat.name;
    }
    if (d.name !== undefined) patch.name = d.name;
    if (d.price !== undefined) patch.price_display = d.price;
    if (d.priceNumeric !== undefined) patch.price_numeric = d.priceNumeric;
    if (d.description !== undefined) patch.description = d.description;
    if (d.badge !== undefined) patch.badge = d.badge;
    if (d.imageUrl !== undefined) patch.image_url = d.imageUrl;
    if (d.tags !== undefined) patch.tags = d.tags;
    if (d.attributes !== undefined) patch.attributes = d.attributes;
    if (d.available !== undefined) patch.available = d.available;
    if (d.position !== undefined) patch.position = d.position;
    return patch;
  },
  mapRow: mapCatalogueItemRow,
});

export const highlightsHandlers = createTenantCrudHandlers({
  table: "highlights",
  sectionKey: "highlights",
  createSchema: createHighlightSchema,
  updateSchema: updateHighlightSchema,
  orderBy: "position",
  toDbCreate: (d) => ({
    title: d.title,
    body: d.body,
    price_tag: d.priceTag ?? null,
    image_url: d.imageUrl ?? null,
    active_from: d.activeFrom,
    active_to: d.activeTo,
    enabled: d.enabled,
    position: d.position,
  }),
  toDbUpdate: (d) => ({
    ...(d.title !== undefined ? { title: d.title } : {}),
    ...(d.body !== undefined ? { body: d.body } : {}),
    ...(d.priceTag !== undefined ? { price_tag: d.priceTag } : {}),
    ...(d.imageUrl !== undefined ? { image_url: d.imageUrl } : {}),
    ...(d.activeFrom !== undefined ? { active_from: d.activeFrom } : {}),
    ...(d.activeTo !== undefined ? { active_to: d.activeTo } : {}),
    ...(d.enabled !== undefined ? { enabled: d.enabled } : {}),
    ...(d.position !== undefined ? { position: d.position } : {}),
  }),
  mapRow: mapHighlightRow,
});

export const scheduleHandlers = createTenantCrudHandlers({
  table: "schedule_entries",
  sectionKey: "schedule",
  createSchema: createScheduleSchema,
  updateSchema: updateScheduleSchema,
  orderBy: "position",
  toDbCreate: (d) => ({
    day_or_label: d.dayOrLabel,
    time_range: d.timeRange,
    detail: d.detail,
    attributes: d.attributes,
    position: d.position,
    enabled: d.enabled,
  }),
  toDbUpdate: (d) => ({
    ...(d.dayOrLabel !== undefined ? { day_or_label: d.dayOrLabel } : {}),
    ...(d.timeRange !== undefined ? { time_range: d.timeRange } : {}),
    ...(d.detail !== undefined ? { detail: d.detail } : {}),
    ...(d.attributes !== undefined ? { attributes: d.attributes } : {}),
    ...(d.position !== undefined ? { position: d.position } : {}),
    ...(d.enabled !== undefined ? { enabled: d.enabled } : {}),
  }),
  mapRow: mapScheduleRow,
});

export const teamHandlers = createTenantCrudHandlers({
  table: "team_members",
  sectionKey: "team",
  createSchema: createTeamMemberSchema,
  updateSchema: updateTeamMemberSchema,
  orderBy: "position",
  toDbCreate: (d) => ({
    name: d.name,
    role: d.role,
    bio: d.bio,
    photo_url: d.photoUrl ?? null,
    visible: d.visible,
    position: d.position,
  }),
  toDbUpdate: (d) => ({
    ...(d.name !== undefined ? { name: d.name } : {}),
    ...(d.role !== undefined ? { role: d.role } : {}),
    ...(d.bio !== undefined ? { bio: d.bio } : {}),
    ...(d.photoUrl !== undefined ? { photo_url: d.photoUrl } : {}),
    ...(d.visible !== undefined ? { visible: d.visible } : {}),
    ...(d.position !== undefined ? { position: d.position } : {}),
  }),
  mapRow: mapTeamRow,
});

export const galleryHandlers = createTenantCrudHandlers({
  table: "gallery_items",
  sectionKey: "gallery",
  createSchema: createGalleryItemSchema,
  updateSchema: updateGalleryItemSchema,
  orderBy: "position",
  toDbCreate: (d) => ({
    kind: d.kind,
    category: d.category,
    title: d.title,
    media_url: d.mediaUrl ?? null,
    thumbnail_url: d.thumbnailUrl ?? null,
    tint: d.tint,
    position: d.position,
    enabled: d.enabled,
  }),
  toDbUpdate: (d) => ({
    ...(d.kind !== undefined ? { kind: d.kind } : {}),
    ...(d.category !== undefined ? { category: d.category } : {}),
    ...(d.title !== undefined ? { title: d.title } : {}),
    ...(d.mediaUrl !== undefined ? { media_url: d.mediaUrl } : {}),
    ...(d.thumbnailUrl !== undefined ? { thumbnail_url: d.thumbnailUrl } : {}),
    ...(d.tint !== undefined ? { tint: d.tint } : {}),
    ...(d.position !== undefined ? { position: d.position } : {}),
    ...(d.enabled !== undefined ? { enabled: d.enabled } : {}),
  }),
  mapRow: (row) =>
    row.kind === "video"
      ? { kind: "video" as const, ...mapVideoRow(row) }
      : { kind: "photo" as const, ...mapGalleryPhotoRow(row) },
});

export const aboutBlocksHandlers = createTenantCrudHandlers({
  table: "about_blocks",
  sectionKey: "about",
  createSchema: createAboutBlockSchema,
  updateSchema: updateAboutBlockSchema,
  orderBy: "position",
  toDbCreate: (d) => ({
    block_type: d.blockType,
    content: d.content,
    media_url: d.mediaUrl ?? null,
    position: d.position,
  }),
  toDbUpdate: (d) => ({
    ...(d.blockType !== undefined ? { block_type: d.blockType } : {}),
    ...(d.content !== undefined ? { content: d.content } : {}),
    ...(d.mediaUrl !== undefined ? { media_url: d.mediaUrl } : {}),
    ...(d.position !== undefined ? { position: d.position } : {}),
  }),
  mapRow: mapAboutBlockRow,
});

export const faqsHandlers = createTenantCrudHandlers({
  table: "faqs",
  sectionKey: "faq",
  createSchema: createFaqSchema,
  updateSchema: updateFaqSchema,
  orderBy: "position",
  toDbCreate: (d) => ({
    question: d.question,
    answer: d.answer,
    position: d.position,
    enabled: d.enabled,
  }),
  toDbUpdate: (d) => ({
    ...(d.question !== undefined ? { question: d.question } : {}),
    ...(d.answer !== undefined ? { answer: d.answer } : {}),
    ...(d.position !== undefined ? { position: d.position } : {}),
    ...(d.enabled !== undefined ? { enabled: d.enabled } : {}),
  }),
  mapRow: mapFaqRow,
});

export const branchesHandlers = createTenantCrudHandlers({
  table: "branches",
  sectionKey: "contact",
  createSchema: createBranchSchema,
  updateSchema: updateBranchSchema,
  orderBy: "position",
  beforeCreate: async (tenantId) => {
    const existing = await getBackend().countBranches(tenantId);
    if (existing >= 1) {
      await assertTenantFeature(
        tenantId,
        "extra_branches",
        "Upgrade to Pro or Super to add multiple branch locations."
      );
    }
  },
  beforeDelete: async (tenantId, id) => {
    // Protect primary branch and prevent leaving a tenant with zero branches
    const admin = createSupabaseAdminClient();
    const { data: branch } = await admin
      .from("branches")
      .select("is_primary")
      .eq("id", id)
      .eq("tenant_id", tenantId)
      .maybeSingle();
    if (branch?.is_primary) {
      throw badRequest("Your primary location cannot be deleted. Edit its details instead.");
    }
    const count = await getBackend().countBranches(tenantId);
    if (count <= 1) {
      throw badRequest("At least one contact location is required.");
    }
  },
  toDbCreate: (d) => ({
    name: d.name,
    address: d.address,
    primary_phone: d.primaryPhone,
    secondary_phone: d.secondaryPhone,
    email: d.email,
    whatsapp_number: d.whatsappNumber,
    hours: d.hours,
    order_cutoff_note: d.orderCutoffNote,
    map_url: d.mapUrl ?? null,
    social_links: d.socialLinks,
    is_primary: d.isPrimary,
    position: d.position,
  }),
  toDbUpdate: (d) => ({
    ...(d.name !== undefined ? { name: d.name } : {}),
    ...(d.address !== undefined ? { address: d.address } : {}),
    ...(d.primaryPhone !== undefined ? { primary_phone: d.primaryPhone } : {}),
    ...(d.secondaryPhone !== undefined ? { secondary_phone: d.secondaryPhone } : {}),
    ...(d.email !== undefined ? { email: d.email } : {}),
    ...(d.whatsappNumber !== undefined ? { whatsapp_number: d.whatsappNumber } : {}),
    ...(d.hours !== undefined ? { hours: d.hours } : {}),
    ...(d.orderCutoffNote !== undefined ? { order_cutoff_note: d.orderCutoffNote } : {}),
    ...(d.mapUrl !== undefined ? { map_url: d.mapUrl } : {}),
    ...(d.socialLinks !== undefined ? { social_links: d.socialLinks } : {}),
    ...(d.isPrimary !== undefined ? { is_primary: d.isPrimary } : {}),
    ...(d.position !== undefined ? { position: d.position } : {}),
  }),
  mapRow: mapBranchRow,
});

export const reviewsHandlers = createTenantCrudHandlers({
  table: "reviews",
  sectionKey: "reviews",
  requiredFeatureKey: "google_reviews",
  createSchema: createReviewSchema,
  updateSchema: updateReviewSchema,
  orderBy: "created_at",
  ascending: false,
  toDbCreate: (d) => ({
    source: d.source,
    author: d.author,
    rating: d.rating,
    comment: d.comment,
    reviewed_at_label: d.reviewedAtLabel,
    visible: d.visible,
  }),
  toDbUpdate: (d) => ({
    ...(d.source !== undefined ? { source: d.source } : {}),
    ...(d.author !== undefined ? { author: d.author } : {}),
    ...(d.rating !== undefined ? { rating: d.rating } : {}),
    ...(d.comment !== undefined ? { comment: d.comment } : {}),
    ...(d.reviewedAtLabel !== undefined ? { reviewed_at_label: d.reviewedAtLabel } : {}),
    ...(d.visible !== undefined ? { visible: d.visible } : {}),
  }),
  mapRow: mapReviewRow,
});

export const requestsHandlers = createTenantCrudHandlers({
  table: "requests",
  sectionKey: "contact",
  requiredFeatureKey: "enquiry_inbox",
  createSchema: z.never(),
  updateSchema: updateRequestSchema,
  orderBy: "created_at",
  ascending: false,
  toDbCreate: () => ({}),
  toDbUpdate: (d) => ({
    ...(d.status !== undefined ? { status: d.status } : {}),
    ...(d.internalNote !== undefined ? { internal_note: d.internalNote } : {}),
  }),
  mapRow: mapRequestRow,
});

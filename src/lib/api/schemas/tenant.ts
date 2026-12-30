import { z } from "zod";

const optionalUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (v) => v === "" || /^https?:\/\//i.test(v),
    "URL must start with http:// or https://"
  )
  .nullable()
  .optional();

/**
 * Tenant-editable site settings.
 * Explicitly excludes protected fields (`subdomain`, `theme_id`, `plan_tier`,
 * `status`, `subscription_ends_on`, etc.) — one theme per tenant at creation.
 */
export const adminLocaleSchema = z.enum(["en", "ta", "hi", "kn", "ml", "te"]);

export const updateTenantSettingsSchema = z
  .object({
    businessName: z.string().trim().min(2).max(120).optional(),
    adminLocale: adminLocaleSchema.optional(),
    adminTourCompleted: z.boolean().optional(),
    announcement: z.string().trim().max(300).optional(),
    announcementEnabled: z.boolean().optional(),
    slideshowIntervalSec: z.number().int().min(2).max(30).optional(),
    logoText: z.string().trim().max(80).optional(),
    primaryLogoUrl: optionalUrlSchema,
    headerLogoUrl: optionalUrlSchema,
    faviconUrl: optionalUrlSchema,
    googlePlaceId: z.string().trim().max(255).nullable().optional(),
    googleConnected: z.boolean().optional(),
    seo: z.record(z.string(), z.unknown()).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one setting to update.",
  });

export const bulkUpdateSectionsSchema = z.object({
  sections: z
    .array(
      z.object({
        sectionKey: z
          .string()
          .trim()
          .toLowerCase()
          .regex(/^[a-z][a-z0-9_]{1,48}$/),
        title: z.string().trim().min(1).max(120),
        description: z.string().trim().max(500).optional().default(""),
        position: z.number().int().min(0).max(100),
        enabled: z.boolean(),
        settings: z.record(z.string(), z.unknown()).optional().default({}),
      })
    )
    .min(1)
    .max(40),
});

export const createSlideSchema = z.object({
  device: z.enum(["desktop", "mobile"]).default("desktop"),
  eyebrow: z.string().trim().max(80).optional().default(""),
  title: z.string().trim().min(1, "Slide title is required.").max(140),
  subtitle: z.string().trim().max(300).optional().default(""),
  ctaLabel: z.string().trim().max(60).optional().default("Explore"),
  gradient: z.string().trim().max(200).optional().default(""),
  imageUrl: optionalUrlSchema,
  position: z.number().int().min(0).max(500).optional().default(0),
  enabled: z.boolean().optional().default(true),
});

export const updateSlideSchema = createSlideSchema.partial();

export const createCatalogueItemSchema = z.object({
  name: z.string().trim().min(1, "Item name is required.").max(140),
  category: z.string().trim().min(1).max(80).optional().default("General"),
  price: z.string().trim().min(1, "Price is required.").max(60),
  priceNumeric: z.number().min(0).max(10_000_000).nullable().optional(),
  description: z.string().trim().max(1000).optional().default(""),
  badge: z.string().trim().max(40).nullable().optional(),
  imageUrl: optionalUrlSchema,
  tags: z.array(z.string().trim().max(40)).max(20).optional().default([]),
  attributes: z.record(z.string(), z.unknown()).optional().default({}),
  available: z.boolean().optional().default(true),
  position: z.number().int().min(0).max(1000).optional().default(0),
});

export const updateCatalogueItemSchema = createCatalogueItemSchema.partial();

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD.");

export const createHighlightSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required.").max(120),
    body: z.string().trim().min(1, "Description is required.").max(1000),
    priceTag: z.string().trim().max(60).nullable().optional(),
    imageUrl: optionalUrlSchema,
    activeFrom: isoDate,
    activeTo: isoDate,
    enabled: z.boolean().optional().default(true),
    position: z.number().int().min(0).max(500).optional().default(0),
  })
  .refine((d) => d.activeTo >= d.activeFrom, {
    path: ["activeTo"],
    message: "End date must be on or after start date.",
  });

export const updateHighlightSchema = z
  .object({
    title: z.string().trim().min(1).max(120).optional(),
    body: z.string().trim().min(1).max(1000).optional(),
    priceTag: z.string().trim().max(60).nullable().optional(),
    imageUrl: optionalUrlSchema,
    activeFrom: isoDate.optional(),
    activeTo: isoDate.optional(),
    enabled: z.boolean().optional(),
    position: z.number().int().min(0).max(500).optional(),
  })
  .refine(
    (d) => !d.activeFrom || !d.activeTo || d.activeTo >= d.activeFrom,
    {
      path: ["activeTo"],
      message: "End date must be on or after start date.",
    }
  );

export const createScheduleSchema = z.object({
  dayOrLabel: z.string().trim().min(1, "Day or label is required.").max(80),
  timeRange: z.string().trim().min(1, "Time range is required.").max(80),
  detail: z.string().trim().max(300).optional().default(""),
  attributes: z.record(z.string(), z.unknown()).optional().default({}),
  position: z.number().int().min(0).max(500).optional().default(0),
  enabled: z.boolean().optional().default(true),
});

export const updateScheduleSchema = createScheduleSchema.partial();

export const createTeamMemberSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(120),
  role: z.string().trim().max(120).optional().default(""),
  bio: z.string().trim().max(1000).optional().default(""),
  photoUrl: optionalUrlSchema,
  visible: z.boolean().optional().default(true),
  position: z.number().int().min(0).max(500).optional().default(0),
});

export const updateTeamMemberSchema = createTeamMemberSchema.partial();

export const createGalleryItemSchema = z.object({
  kind: z.enum(["photo", "video"]).default("photo"),
  category: z.string().trim().max(80).optional().default("Featured"),
  title: z.string().trim().max(140).optional().default(""),
  mediaUrl: optionalUrlSchema,
  thumbnailUrl: optionalUrlSchema,
  tint: z.string().trim().max(40).optional().default(""),
  position: z.number().int().min(0).max(500).optional().default(0),
  enabled: z.boolean().optional().default(true),
});

export const updateGalleryItemSchema = createGalleryItemSchema.partial();

export const createAboutBlockSchema = z.object({
  blockType: z.enum(["heading", "text", "image", "video"]),
  content: z.string().trim().max(5000).optional().default(""),
  mediaUrl: optionalUrlSchema,
  position: z.number().int().min(0).max(500).optional().default(0),
});

export const updateAboutBlockSchema = createAboutBlockSchema.partial();

export const createFaqSchema = z.object({
  question: z.string().trim().min(1, "Question is required.").max(300),
  answer: z.string().trim().min(1, "Answer is required.").max(2000),
  position: z.number().int().min(0).max(500).optional().default(0),
  enabled: z.boolean().optional().default(true),
});

export const updateFaqSchema = createFaqSchema.partial();

export const createBranchSchema = z.object({
  name: z.string().trim().min(1, "Branch name is required.").max(120),
  address: z.string().trim().min(1, "Address is required.").max(500),
  primaryPhone: z.string().trim().max(30).optional().default(""),
  secondaryPhone: z.string().trim().max(30).optional().default(""),
  email: z.string().trim().max(150).optional().default(""),
  whatsappNumber: z.string().trim().max(30).optional().default(""),
  hours: z.string().trim().max(200).optional().default(""),
  orderCutoffNote: z.string().trim().max(300).optional().default(""),
  mapUrl: optionalUrlSchema,
  socialLinks: z.record(z.string(), z.string()).optional().default({}),
  isPrimary: z.boolean().optional().default(false),
  position: z.number().int().min(0).max(100).optional().default(0),
});

export const updateBranchSchema = createBranchSchema.partial();

export const createReviewSchema = z.object({
  source: z.string().trim().max(40).optional().default("manual"),
  author: z.string().trim().min(1, "Author name is required.").max(120),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(2000).optional().default(""),
  reviewedAtLabel: z.string().trim().max(80).optional().default(""),
  visible: z.boolean().optional().default(true),
});

export const updateReviewSchema = createReviewSchema.partial();

export const updateRequestSchema = z
  .object({
    status: z.enum(["new", "replied", "done", "archived"]).optional(),
    internalNote: z.string().trim().max(1000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide status or internalNote to update.",
  });

export const mediaFolderSchema = z.enum([
  "logos",
  "slides",
  "catalogue",
  "gallery",
  "highlights",
  "team",
  "about",
]);

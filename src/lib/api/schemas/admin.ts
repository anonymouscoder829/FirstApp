import { z } from "zod";
import { strongPasswordSchema } from "./auth";

export const uuidSchema = z.string().uuid("Invalid identifier.");

/**
 * Open-ended business type slug — actual existence & active status are
 * validated directly against the `business_types` table in Postgres.
 */
export const businessTypeSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z][a-z0-9_-]{1,39}$/, "Invalid business type key.");
export const planTierSchema = z.enum(["normal", "pro", "super"]);
export const tenantStatusSchema = z.enum(["trial", "active", "inactive"]);
export const paymentModeSchema = z.enum([
  "UPI",
  "Bank transfer",
  "Cash",
  "Card",
  "Other",
]);
export const adminRoleSchema = z.enum(["superuser", "support"]);
export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be formatted as YYYY-MM-DD.");

export const subdomainSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Subdomain must be at least 2 characters.")
  .max(50, "Subdomain must be 50 characters or fewer.")
  .regex(
    /^[a-z0-9]([a-z0-9-]{0,48}[a-z0-9])?$/,
    "Use lowercase letters, numbers, or single hyphens only."
  );

export const createTenantSchema = z
  .object({
    businessName: z.string().trim().min(2, "Business name is required.").max(120),
    subdomain: subdomainSlugSchema,
    ownerName: z.string().trim().min(2, "Owner name is required.").max(120),
    ownerEmail: z.string().trim().toLowerCase().email("Enter a valid admin email."),
    ownerPhone: z.string().trim().min(6, "Enter a valid phone number.").max(30),
    businessType: businessTypeSchema,
    themeSlug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9][a-z0-9-]{1,48}$/, "Invalid theme slug."),
    planTier: planTierSchema,
    status: z.enum(["trial", "active"]),
    expiryDate: isoDateSchema,
    internalNotes: z.string().trim().max(2000).optional().default(""),
    credentialMode: z.enum(["auto", "manual"]),
    manualPassword: strongPasswordSchema.nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.credentialMode === "manual" && !data.manualPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["manualPassword"],
        message: "Provide a password when credential mode is manual.",
      });
    }
  });

export const updateTenantSchema = z
  .object({
    businessName: z.string().trim().min(2).max(120).optional(),
    status: tenantStatusSchema.optional(),
    planTier: planTierSchema.optional(),
    internalNotes: z.string().trim().max(2000).optional(),
    flaggedContent: z.boolean().optional(),
    trialEndsOn: isoDateSchema.nullable().optional(),
    subscriptionEndsOn: isoDateSchema.optional(),
    storageLimitMb: z.number().int().min(50).max(50000).optional(),
    customDomain: z
      .string()
      .trim()
      .toLowerCase()
      .max(253)
      .nullable()
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });

export const setFeatureOverrideSchema = z.object({
  featureKey: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z][a-z0-9_]{1,48}$/, "Invalid feature key."),
  enabled: z.boolean().nullable(),
});

export const impersonateTenantSchema = z.object({
  reason: z.string().trim().max(500).optional().default("Support review"),
});

export const recordPaymentSchema = z.object({
  tenantId: uuidSchema,
  amountInr: z.number().positive("Amount must be greater than zero.").max(10_000_000),
  mode: paymentModeSchema,
  extendDays: z.number().int().min(0).max(3660),
  periodLabel: z.string().trim().min(1, "Period label is required.").max(80),
  paidAt: isoDateSchema.optional(),
  notes: z.string().trim().max(1000).optional().default(""),
});

export const updateTierFeatureSchema = z.object({
  planTier: planTierSchema,
  featureKey: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z][a-z0-9_]{1,48}$/, "Invalid feature key."),
  enabled: z.boolean(),
});

export const upsertBusinessTypeSectionSchema = z.object({
  businessTypeKey: businessTypeSchema,
  sectionKey: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z][a-z0-9_]{1,48}$/, "Invalid section key."),
  enabled: z.boolean(),
  defaultEnabled: z.boolean().optional(),
  defaultPosition: z.number().int().min(0).max(1000).optional(),
  labelOverride: z.string().trim().max(120).nullable().optional(),
  descriptionOverride: z.string().trim().max(400).nullable().optional(),
  defaultSettings: z.record(z.string(), z.unknown()).optional(),
});

export const reorderBusinessTypeSectionsSchema = z.object({
  businessTypeKey: businessTypeSchema,
  orderedSectionKeys: z
    .array(
      z
        .string()
        .trim()
        .toLowerCase()
        .regex(/^[a-z][a-z0-9_]{1,48}$/)
    )
    .min(1)
    .max(60),
});

export const createStaffSchema = z.object({
  name: z.string().trim().min(2, "Name is required.").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  role: adminRoleSchema,
});

export const updateStaffSchema = z
  .object({
    fullName: z.string().trim().min(2).max(120).optional(),
    role: adminRoleSchema.optional(),
    active: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });

export const updateLeadSchema = z
  .object({
    status: z.enum(["new", "contacted", "converted", "closed"]).optional(),
    notes: z.string().trim().max(2000).optional(),
    followUpOn: isoDateSchema.nullable().optional(),
    convertedTenantId: uuidSchema.nullable().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });

export const tenantListQuerySchema = z.object({
  status: tenantStatusSchema.optional(),
  businessType: businessTypeSchema.optional(),
  planTier: planTierSchema.optional(),
  q: z.string().trim().max(120).optional(),
  includeDemo: z
    .enum(["true", "false"])
    .optional()
    .transform((v) => v !== "false"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
});

export const auditQuerySchema = z.object({
  tenantId: uuidSchema.optional(),
  actorRole: adminRoleSchema.optional(),
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(50),
});

export const paymentQuerySchema = z.object({
  tenantId: uuidSchema.optional(),
  mode: paymentModeSchema.optional(),
  from: isoDateSchema.optional(),
  to: isoDateSchema.optional(),
});

export type CreateTenantPayload = z.infer<typeof createTenantSchema>;
export type UpdateTenantPayload = z.infer<typeof updateTenantSchema>;
export type RecordPaymentPayload = z.infer<typeof recordPaymentSchema>;
export type CreateStaffPayload = z.infer<typeof createStaffSchema>;
export type UpdateStaffPayload = z.infer<typeof updateStaffSchema>;
export type UpdateLeadPayload = z.infer<typeof updateLeadSchema>;

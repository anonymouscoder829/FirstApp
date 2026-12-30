import { z } from "zod";

export const createDemoLeadSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(120),
  phone: z
    .string()
    .trim()
    .min(6, "Enter a valid phone or WhatsApp number.")
    .max(30),
  businessName: z.string().trim().max(150).optional().default(""),
  businessTypeKey: z
    .string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(32)
    .optional()
    .default("bakery"),
  selectedThemeKey: z.string().trim().max(100).nullable().optional(),
  selectedPlanTier: z.enum(["normal", "pro", "super"]).nullable().optional(),
  source: z.enum(["form", "chatbot"]).optional().default("form"),
  chatSessionId: z.string().uuid().nullable().optional(),
  chatSummary: z.string().trim().max(1000).optional().default(""),
});

export const assistantMessageSchema = z.object({
  sessionId: z.string().uuid().nullable().optional(),
  visitorKey: z.string().trim().min(8).max(128),
  message: z.string().trim().min(1, "Type a message or pick a quick option.").max(500),
  sourcePath: z.string().trim().max(200).optional().default("/"),
});

export const createCustomerRequestSchema = z.object({
  requestType: z.string().trim().min(1).max(80).optional().default("enquiry"),
  customerName: z.string().trim().min(1, "Your name is required.").max(120),
  phone: z
    .string()
    .trim()
    .min(6, "Enter a valid phone number.")
    .max(30),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email.")
    .or(z.literal(""))
    .optional()
    .default(""),
  summary: z.string().trim().max(1000).optional().default(""),
  payload: z.record(z.string(), z.unknown()).optional().default({}),
  scheduledFor: z.string().datetime({ offset: true }).nullable().optional(),
});

export type CreateDemoLeadInput = z.infer<typeof createDemoLeadSchema>;
export type CreateCustomerRequestInput = z.infer<typeof createCustomerRequestSchema>;

import "server-only";

import { faqItems, pricingPlans } from "@/features/marketing/data/landing-content";
import { themeShowcaseItems } from "@/features/marketing/data/theme-showcase";

export interface AssistantResponse {
  reply: string;
  intentKey: string;
  wasFallback: boolean;
  themeKeys?: string[];
  suggestions: string[];
  openLeadForm?: boolean;
  leadBusinessType?: "bakery" | "gym" | "salon" | "other";
  showWhatsApp?: boolean;
}

interface IntentRule {
  intentKey: string;
  keywords: string[];
  phrases?: string[];
  build: (rawMessage: string) => AssistantResponse;
}

const DEFAULT_CHIPS = [
  "Show bakery themes",
  "Show gym themes",
  "Show salon themes",
  "How does pricing work?",
  "Can I update my site myself?",
  "Book a demo",
];

function getThemeKeysByCategory(category: "bakery" | "gym" | "salon"): string[] {
  return themeShowcaseItems
    .filter((item) => item.template.category === category)
    .map((item) => item.key);
}

function getAllThemeKeys(): string[] {
  return themeShowcaseItems.map((item) => item.key);
}

const INTENT_RULES: IntentRule[] = [
  {
    intentKey: "greeting",
    keywords: ["hi", "hello", "hey", "namaste", "vanakkam", "good morning", "good evening"],
    build: () => ({
      reply:
        "Hi! I can help you explore ready-made themes for your bakery, gym or salon, answer questions about how Elite works, or set up a quick callback.",
      intentKey: "greeting",
      wasFallback: false,
      suggestions: DEFAULT_CHIPS.slice(0, 5),
    }),
  },
  {
    intentKey: "themes_bakery",
    keywords: ["bakery", "baker", "cake", "pastry", "patisserie", "bread", "sweet"],
    build: () => ({
      reply:
        "Here are our 3 ready-made Bakery themes. Each includes a menu, today's specials board, custom cake enquiry form, gallery and one-tap WhatsApp button. Tap any theme to preview it live:",
      intentKey: "themes_bakery",
      wasFallback: false,
      themeKeys: getThemeKeysByCategory("bakery"),
      suggestions: ["How does pricing work?", "Can I update my site myself?", "Book a demo"],
      leadBusinessType: "bakery",
    }),
  },
  {
    intentKey: "themes_gym",
    keywords: ["gym", "fitness", "workout", "yoga", "pilates", "trainer", "crossfit", "wellness"],
    build: () => ({
      reply:
        "Here are our 3 ready-made Gym & Wellness themes. Each includes plans & pricing, class timetable, free trial booking requests, trainer profiles and reviews. Tap any theme to preview it live:",
      intentKey: "themes_gym",
      wasFallback: false,
      themeKeys: getThemeKeysByCategory("gym"),
      suggestions: ["How does pricing work?", "Do I need my own domain?", "Book a demo"],
      leadBusinessType: "gym",
    }),
  },
  {
    intentKey: "themes_salon",
    keywords: ["salon", "parlour", "parlor", "beauty", "hair", "bridal", "spa", "barber", "makeup", "skin"],
    build: () => ({
      reply:
        "Here are our 3 ready-made Salon themes. Each includes a service menu with duration, offers & bridal packages, appointment request form, stylist profiles and lookbook. Tap any theme to preview it live:",
      intentKey: "themes_salon",
      wasFallback: false,
      themeKeys: getThemeKeysByCategory("salon"),
      suggestions: ["How does pricing work?", "Can I update my site myself?", "Book a demo"],
      leadBusinessType: "salon",
    }),
  },
  {
    intentKey: "themes_all",
    keywords: ["theme", "themes", "template", "templates", "demo", "demos", "sample", "preview", "design", "designs"],
    phrases: ["show themes", "live demo", "see website"],
    build: () => ({
      reply:
        "We have 9 live ready-made themes across Bakery, Gym and Salon. Pick your business type below or tap a theme card to inspect it in desktop or mobile view:",
      intentKey: "themes_all",
      wasFallback: false,
      themeKeys: getAllThemeKeys().slice(0, 6),
      suggestions: ["Show bakery themes", "Show gym themes", "Show salon themes", "Book a demo"],
    }),
  },
  {
    intentKey: "book_demo",
    keywords: ["book", "callback", "call me", "contact", "talk", "human", "speak", "start", "signup", "get started", "interested"],
    phrases: ["book a demo", "request a callback", "talk to us", "want a website"],
    build: () => ({
      reply:
        "Happy to set up a quick walkthrough! Drop your name and phone/WhatsApp number below and our team will call you back.",
      intentKey: "book_demo",
      wasFallback: false,
      openLeadForm: true,
      showWhatsApp: true,
      suggestions: ["Show bakery themes", "Show gym themes", "Show salon themes"],
    }),
  },
  {
    intentKey: "pricing",
    keywords: ["price", "pricing", "cost", "fee", "fees", "charge", "charges", "plan", "plans", "rate", "rates", "rs", "inr", "rupee", "budget", "pay", "payment", "commission", "monthly", "yearly"],
    phrases: ["how much", "what is the cost"],
    build: () => {
      const planNames = pricingPlans.map((p) => p.name).join(", ");
      const faq = faqItems[4];
      return {
        reply: `We offer three plans — ${planNames} — billed directly monthly or yearly with zero payment gateway fees or commission on your customer enquiries. ${faq.answer} Share your number below for exact plan pricing tailored to your shop.`,
        intentKey: "pricing",
        wasFallback: false,
        openLeadForm: true,
        showWhatsApp: true,
        suggestions: ["What is the difference between plans?", "Do I need my own domain?", "Show themes"],
      };
    },
  },
  {
    intentKey: "plan_comparison",
    keywords: ["difference", "compare", "normal", "pro", "super", "feature", "features", "included", "white label", "whitelabel", "powered by"],
    build: () => ({
      reply:
        "• Normal: Your own subdomain, full admin panel, gallery, videos, enquiry inbox & WhatsApp button.\n• Pro (most popular): Adds Google reviews, WhatsApp specials banner share & extra branches.\n• Super: Adds custom domain connection, removing 'Powered by Elite' and priority onboarding.",
      intentKey: "plan_comparison",
      wasFallback: false,
      suggestions: ["How does pricing work?", "Do I need my own domain?", "Book a demo"],
    }),
  },
  {
    intentKey: "domain",
    keywords: ["domain", "url", "subdomain", "link", "address", "www", "custom domain", ".com"],
    build: () => ({
      reply: faqItems[3].answer,
      intentKey: "domain",
      wasFallback: false,
      suggestions: ["How does pricing work?", "Can I update my site myself?", "Book a demo"],
    }),
  },
  {
    intentKey: "admin_panel",
    keywords: ["update", "edit", "manage", "change", "admin", "panel", "technical", "coding", "code", "skills", "photo", "photos", "menu", "hours", "timing", "offer", "offers", "banner"],
    phrases: ["do i need technical", "update myself"],
    build: () => ({
      reply: `${faqItems[0].answer} You get your own phone-friendly admin panel matched to your theme — update prices, offers, photos, timings and even generate WhatsApp specials banners in seconds.`,
      intentKey: "admin_panel",
      wasFallback: false,
      suggestions: ["How do enquiries reach me?", "Will it work on mobile?", "Book a demo"],
    }),
  },
  {
    intentKey: "enquiries",
    keywords: ["enquiry", "enquiries", "inquiry", "order", "orders", "booking", "lead", "leads", "message", "customer", "reach"],
    build: () => ({
      reply: faqItems[2].answer,
      intentKey: "enquiries",
      wasFallback: false,
      suggestions: ["Can I update my site myself?", "How does pricing work?", "Book a demo"],
    }),
  },
  {
    intentKey: "mobile",
    keywords: ["mobile", "phone", "responsive", "android", "iphone", "app"],
    build: () => ({
      reply: faqItems[1].answer,
      intentKey: "mobile",
      wasFallback: false,
      suggestions: ["Show themes", "Can I update my site myself?", "Book a demo"],
    }),
  },
  {
    intentKey: "whatsapp",
    keywords: ["whatsapp", "wa", "chat", "broadcast", "status"],
    build: () => ({
      reply:
        "Yes! Every website includes a one-tap WhatsApp chat button and sticky mobile bar so customers can message you instantly. On Pro and Super plans, your admin panel also generates ready-to-post WhatsApp specials status banners.",
      intentKey: "whatsapp",
      wasFallback: false,
      showWhatsApp: true,
      suggestions: ["Show bakery themes", "How does pricing work?", "Book a demo"],
    }),
  },
  {
    intentKey: "google_reviews",
    keywords: ["google", "review", "reviews", "rating", "ratings", "maps", "seo"],
    build: () => ({
      reply:
        "Pro and Super plans include Google Reviews display so visitors immediately see your real ratings and feedback from Google Business Profile. Every site is also built with clean mobile structure and search-friendly headings.",
      intentKey: "google_reviews",
      wasFallback: false,
      suggestions: ["What is the difference between plans?", "Do I need my own domain?", "Book a demo"],
    }),
  },
  {
    intentKey: "subscription_expiry",
    keywords: ["expire", "expiry", "expired", "renew", "renewal", "cancel", "pause", "suspend", "stop", "inactive", "503"],
    build: () => ({
      reply: faqItems[5].answer,
      intentKey: "subscription_expiry",
      wasFallback: false,
      suggestions: ["How does pricing work?", "Book a demo"],
    }),
  },
  {
    intentKey: "online_payments_future",
    keywords: ["gateway", "razorpay", "stripe", "upi checkout", "cart", "delivery app", "ecommerce"],
    build: () => ({
      reply:
        "In this release, Elite focuses on fast showcase websites, WhatsApp enquiries and direct lead capture with zero commission. Online checkout, carts and automated WhatsApp Business API messaging are planned as future upgrades.",
      intentKey: "online_payments_future",
      wasFallback: false,
      suggestions: ["How do enquiries reach me?", "How does pricing work?", "Book a demo"],
    }),
  },
  {
    intentKey: "other_business",
    keywords: ["jewellery", "jewelry", "clinic", "hospital", "restaurant", "cafe", "hotel", "shop", "store", "school", "other"],
    build: () => ({
      reply:
        "We currently launch with Bakery, Gym and Salon — and the platform is designed to add more business types cleanly over time. Leave your number below and tell us your business type so our team can let you know how we can fit it!",
      intentKey: "other_business",
      wasFallback: false,
      openLeadForm: true,
      leadBusinessType: "other",
      showWhatsApp: true,
      suggestions: ["Show themes", "How does pricing work?"],
    }),
  },
];

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s.'-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchesKeyword(text: string, keyword: string): boolean {
  if (keyword.includes(" ")) return text.includes(keyword);
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`\\b${escaped}\\b`, "i").test(text);
}

/**
 * Deterministic rule + FAQ assistant (zero LLM API dependency).
 * Swap or augment fallback handling later by attaching a grounded LLM call
 * inside the fallback branch without altering API routes or UI components.
 */
export function resolveAssistantReply(rawMessage: string): AssistantResponse {
  const normalized = normalizeText(rawMessage);

  // Score every rule so specific intents beat generic greetings
  let bestRule: IntentRule | null = null;
  let bestScore = 0;

  for (const rule of INTENT_RULES) {
    let score = 0;
    if (rule.phrases) {
      for (const phrase of rule.phrases) {
        if (normalized.includes(phrase)) score += 4;
      }
    }
    for (const kw of rule.keywords) {
      if (matchesKeyword(normalized, kw)) {
        score += rule.intentKey === "greeting" ? 1 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (bestRule && bestScore > 0) {
    return bestRule.build(rawMessage);
  }

  // Graceful fallback — flags `wasFallback: true` in DB so founder sees real unanswered questions
  return {
    reply:
      "Great question! I'm an automated helper focused on our themes, plans and how Elite works, so I don't want to guess on that one. Leave your number below and our team will reply directly — or pick a quick topic:",
    intentKey: "fallback",
    wasFallback: true,
    openLeadForm: true,
    showWhatsApp: true,
    suggestions: [
      "Show bakery themes",
      "Show gym themes",
      "Show salon themes",
      "How does pricing work?",
    ],
  };
}

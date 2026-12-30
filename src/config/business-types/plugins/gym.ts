import { balanceTemplate } from "@/templates/gym/balance";
import { ironTemplate } from "@/templates/gym/iron";
import { pulseTemplate } from "@/templates/gym/pulse";
import type { BusinessTypeManifest } from "../types";

export const gymManifest: BusinessTypeManifest = {
  key: "gym",
  name: "Gym",
  shortLabel: "Gym",
  tagline: "Memberships, batch timetable & free trial bookings",
  hubLabel: "Plans & Team",
  schedulePlaceholder: "e.g. Mon · Wed · Fri",
  adminLabels: {
    catalogueNav: "Plans & Pricing",
    catalogueTitle: "Membership Plans",
    catalogueSubtitle:
      "Keep monthly, quarterly and personal training plans clear and up to date.",
    addItemLabel: "Add plan",
    highlightsNav: "Weekly Offers",
    highlightsTitle: "Weekly Offers",
    highlightsSubtitle:
      "Promote limited-time offers and new batches, then share them directly to WhatsApp.",
    addHighlightLabel: "Post an offer",
    highlightSingular: "offer",
    requestsNav: "Trial Requests",
    requestsTitle: "Free Trial Requests",
    requestsSubtitle:
      "Call or WhatsApp prospects quickly while their motivation is high.",
    scheduleNav: "Timetable",
    scheduleTitle: "Class & Batch Timetable",
    scheduleSubtitle:
      "Share morning and evening batches so visitors can pick the slot that fits their day.",
    addScheduleLabel: "Add batch",
    teamNav: "Trainers",
    teamTitle: "Your Trainers",
    teamSubtitle:
      "Introduce your coaches and their specialties to build confidence before a first visit.",
    addTeamLabel: "Add trainer",
    teamOptional: false,
    quickPostAction: "Post weekly offer",
    quickAddItemAction: "Add gym plan",
  },
  catalogueSchema: {
    extraFieldKey: "cycle",
    extraFieldLabel: "Billing cycle",
    extraFieldPlaceholder: "e.g. Monthly, Quarterly",
  },
  publicCopy: {
    primaryCta: "Book Free Trial",
    requestTitle: "Book a free trial session",
    requestSubtitle:
      "Pick your goal and preferred batch time. Our front desk will confirm your visit shortly.",
    catalogueHeading: "Plans & Pricing",
    catalogueSubheading: "Straightforward memberships built for steady progress.",
    highlightsHeading: "Weekly Offers",
    scheduleHeading: "Class & Batch Timetable",
    teamHeading: "Coaches & Trainers",
    quickInfoNote: "Free trial sessions open",
    extraRequestFields: [
      {
        key: "goal",
        label: "Fitness goal",
        type: "select",
        options: ["Fat loss", "Strength & muscle", "General fitness", "Personal training"],
      },
      {
        key: "preferredSlot",
        label: "Preferred time",
        type: "select",
        options: ["Morning (6 AM – 10 AM)", "Midday (11 AM – 4 PM)", "Evening (5 PM – 9 PM)"],
      },
      { key: "visitDate", label: "Preferred date", type: "date" },
    ],
  },
  showcase: {
    sampleSubdomain: "ironfit.elite.com",
    sampleBrand: "IronFit Gym",
    sampleHeroTitle: "Book a free trial",
    sampleHeroSubtitle: "Strength plans, guided classes & coaches.",
    sampleItems: ["Strength", "HIIT", "Personal"],
    includedFeatures: [
      "Plans & pricing showcase",
      "Class & batch timetable",
      "Free trial booking request",
      "Trainers, gallery & reviews",
    ],
  },
  assistantKeywords: ["gym", "fitness", "workout", "yoga", "pilates", "trainer", "crossfit", "wellness"],
  assistantPitch:
    "Each Gym & Wellness theme includes plans & pricing, class timetable, free trial booking requests, trainer profiles and reviews.",
  themes: [
    {
      ...ironTemplate,
      summary:
        "High-contrast black and crimson styling with bold uppercase typography for strength gyms.",
    },
    {
      ...pulseTemplate,
      summary:
        "Dark modern theme energized with neon accents, hero slides, and tabbed programs.",
    },
    {
      ...balanceTemplate,
      summary:
        "Calm sage and white studio look tailored for yoga, pilates, and wellness spaces.",
    },
    {
      slug: "volt",
      name: "Volt Athletic",
      category: "gym",
      description: "Crisp white and cobalt athletic layout; nav_1, split, grid",
      summary:
        "Bright, performance-focused cobalt and slate layout designed for CrossFit boxes and functional studios.",
      layout: { navbar: "nav_1", hero: "split", catalog: "grid" },
      typography: {
        headingFont: '"Inter", system-ui, -apple-system, sans-serif',
        bodyFont: '"Inter", system-ui, -apple-system, sans-serif',
        headingTransform: "none",
        headingWeight: 800,
        letterSpacing: "-0.03em",
      },
      radius: "8px",
      colors: {
        bg: "#f5f7fb",
        surface: "#ffffff",
        surfaceAlt: "#e9eff8",
        text: "#0f172a",
        muted: "#475569",
        accent: "#2563eb",
        accentText: "#ffffff",
        border: "#dbe4f0",
        heroBg: "#0f172a",
        heroText: "#f8fafc",
        heroBorder: "rgba(255, 255, 255, 0.16)",
      },
    },
    {
      slug: "performance-lab",
      name: "Performance Lab",
      category: "gym",
      description: "Graphite dark and electric cyan; nav_3, full, tabs",
      summary:
        "Precision sports-science dark aesthetic with subtle graphite cards and sharp cyan highlights.",
      layout: { navbar: "nav_3", hero: "full", catalog: "tabs" },
      typography: {
        headingFont: '"Inter", system-ui, sans-serif',
        bodyFont: '"Inter", system-ui, sans-serif',
        headingTransform: "none",
        headingWeight: 800,
        letterSpacing: "-0.03em",
      },
      radius: "10px",
      colors: {
        bg: "#0b1015",
        surface: "#131a22",
        surfaceAlt: "#1c2530",
        text: "#eef4f8",
        muted: "#8ea0b2",
        accent: "#06b6d4",
        accentText: "#06151b",
        border: "#25313e",
        heroBg: "#06090d",
        heroText: "#eef4f8",
        heroBorder: "rgba(6, 182, 212, 0.25)",
      },
    },
    {
      slug: "sandstone",
      name: "Sandstone Studio",
      category: "gym",
      description: "Warm sand and muted terracotta; nav_2, slider, list",
      summary:
        "Architectural boutique pilates and recovery studio aesthetic with calm desert tones.",
      layout: { navbar: "nav_2", hero: "slider", catalog: "list" },
      typography: {
        headingFont: 'Georgia, "Times New Roman", serif',
        bodyFont: '"Inter", system-ui, sans-serif',
        headingTransform: "none",
        headingWeight: 600,
        letterSpacing: "-0.015em",
      },
      radius: "12px",
      colors: {
        bg: "#f8f4ef",
        surface: "#ffffff",
        surfaceAlt: "#eee6dc",
        text: "#2c241e",
        muted: "#6e6055",
        accent: "#9f5a3e",
        accentText: "#ffffff",
        border: "#dfd3c5",
        heroBg: "#3d2c22",
        heroText: "#f8f4ef",
        heroBorder: "rgba(255, 255, 255, 0.18)",
      },
    },
  ],
};

import { bloomTemplate } from "@/templates/salon/bloom";
import { luxeTemplate } from "@/templates/salon/luxe";
import { sharpTemplate } from "@/templates/salon/sharp";
import type { BusinessTypeManifest } from "../types";

export const salonManifest: BusinessTypeManifest = {
  key: "salon",
  name: "Salon",
  shortLabel: "Salon",
  tagline: "Service menus, packages & appointment requests",
  hubLabel: "Services & Team",
  schedulePlaceholder: "e.g. Tuesday – Sunday",
  adminLabels: {
    catalogueNav: "Services",
    catalogueTitle: "Service Menu",
    catalogueSubtitle:
      "Organise haircuts, skin rituals, bridal combos and prices cleanly.",
    addItemLabel: "Add service",
    highlightsNav: "Offers & Combos",
    highlightsTitle: "Offers & Packages",
    highlightsSubtitle:
      "Highlight seasonal combos and bridal specials — share straight to WhatsApp status.",
    addHighlightLabel: "Post an offer",
    highlightSingular: "offer",
    requestsNav: "Appointments",
    requestsTitle: "Appointment Requests",
    requestsSubtitle:
      "Confirm preferred slots and answer questions in one tap on WhatsApp.",
    scheduleNav: "Working Hours",
    scheduleTitle: "Studio Working Hours",
    scheduleSubtitle:
      "Display opening times, weekly holidays and peak-hour booking notes.",
    addScheduleLabel: "Add timing slot",
    teamNav: "Stylists",
    teamTitle: "Your Stylists",
    teamSubtitle:
      "Showcase senior stylists, makeup artists and skincare specialists.",
    addTeamLabel: "Add stylist",
    teamOptional: false,
    quickPostAction: "Post combo offer",
    quickAddItemAction: "Add service",
  },
  catalogueSchema: {
    extraFieldKey: "duration",
    extraFieldLabel: "Duration",
    extraFieldPlaceholder: "e.g. 45 min",
  },
  publicCopy: {
    primaryCta: "Book Appointment",
    requestTitle: "Request an appointment",
    requestSubtitle:
      "Choose your service and preferred day. We'll confirm your exact slot by call or WhatsApp.",
    catalogueHeading: "Service Menu",
    catalogueSubheading: "Transparent pricing and durations for every treatment.",
    highlightsHeading: "Offers & Packages",
    scheduleHeading: "Working Hours",
    teamHeading: "Our Stylists",
    quickInfoNote: "Walk-ins & bookings",
    extraRequestFields: [
      { key: "service", label: "Service", type: "text", placeholder: "Haircut, Bridal Makeup, Facial…" },
      { key: "stylist", label: "Preferred stylist (optional)", type: "text", placeholder: "Any available" },
      { key: "preferredDate", label: "Preferred date", type: "date" },
    ],
  },
  showcase: {
    sampleSubdomain: "lumi.elite.com",
    sampleBrand: "Lumi Salon",
    sampleHeroTitle: "Book your visit",
    sampleHeroSubtitle: "Hair, skin & grooming rituals.",
    sampleItems: ["Haircut", "Color", "Facial"],
    includedFeatures: [
      "Service menu with pricing",
      "Offers & bridal packages",
      "Appointment request form",
      "Stylists, lookbook & reviews",
    ],
  },
  assistantKeywords: ["salon", "parlour", "parlor", "beauty", "hair", "bridal", "spa", "barber", "makeup", "skin"],
  assistantPitch:
    "Each Salon theme includes a service menu with duration, offers & bridal packages, appointment request form, stylist profiles and lookbook.",
  themes: [
    {
      ...luxeTemplate,
      summary:
        "Refined black and gold editorial aesthetic with elegant serif typography for premium salons.",
    },
    {
      ...bloomTemplate,
      summary:
        "Gentle blush and white palette designed for beauty studios, skin clinics, and bridal artists.",
    },
    {
      ...sharpTemplate,
      summary:
        "Clean charcoal and white contemporary layout suited for modern unisex salons and barbers.",
    },
    {
      slug: "serenity",
      name: "Serenity Spa",
      category: "salon",
      description: "Eucalyptus teal and alabaster spa palette; nav_3, full, list",
      summary:
        "Tranquil spa aesthetic with airy spacing and soft eucalyptus tones tailored for skin & wellness studios.",
      layout: { navbar: "nav_3", hero: "full", catalog: "list" },
      typography: {
        headingFont: 'Georgia, "Times New Roman", serif',
        bodyFont: '"Inter", system-ui, sans-serif',
        headingTransform: "none",
        headingWeight: 600,
        letterSpacing: "-0.015em",
      },
      radius: "12px",
      colors: {
        bg: "#f4f8f7",
        surface: "#ffffff",
        surfaceAlt: "#e3eeec",
        text: "#18302c",
        muted: "#4d6b66",
        accent: "#2d6a62",
        accentText: "#ffffff",
        border: "#cfe0dc",
        heroBg: "#1b3b36",
        heroText: "#f4f8f7",
        heroBorder: "rgba(255, 255, 255, 0.18)",
      },
    },
    {
      slug: "velvet-plum",
      name: "Velvet Plum",
      category: "salon",
      description: "Deep plum and soft blush gold; nav_2, split, tabs",
      summary:
        "Modern luxury beauty studio theme pairing deep velvet plum with refined ivory and rose accents.",
      layout: { navbar: "nav_2", hero: "split", catalog: "tabs" },
      typography: {
        headingFont: 'Georgia, "Times New Roman", serif',
        bodyFont: '"Inter", system-ui, sans-serif',
        headingTransform: "none",
        headingWeight: 600,
        letterSpacing: "-0.015em",
      },
      radius: "10px",
      colors: {
        bg: "#faf5f7",
        surface: "#ffffff",
        surfaceAlt: "#f1e5ea",
        text: "#2d1a26",
        muted: "#6c5262",
        accent: "#6d2e4e",
        accentText: "#ffffff",
        border: "#e3d1d9",
        heroBg: "#351526",
        heroText: "#faf5f7",
        heroBorder: "rgba(255, 255, 255, 0.18)",
      },
    },
    {
      slug: "slate-atelier",
      name: "Slate Minimal",
      category: "salon",
      description: "Warm stone and crisp obsidian; nav_1, slider, grid",
      summary:
        "Architectural unisex hair studio aesthetic with razor-sharp contrast and calm stone neutrality.",
      layout: { navbar: "nav_1", hero: "slider", catalog: "grid" },
      typography: {
        headingFont: '"Inter", system-ui, sans-serif',
        bodyFont: '"Inter", system-ui, sans-serif',
        headingTransform: "none",
        headingWeight: 700,
        letterSpacing: "-0.03em",
      },
      radius: "6px",
      colors: {
        bg: "#f4f4f2",
        surface: "#ffffff",
        surfaceAlt: "#e7e6e2",
        text: "#18181b",
        muted: "#5a5a5f",
        accent: "#27272a",
        accentText: "#fafafa",
        border: "#d9d8d3",
        heroBg: "#18181b",
        heroText: "#f4f4f2",
        heroBorder: "rgba(255, 255, 255, 0.14)",
      },
    },
  ],
};

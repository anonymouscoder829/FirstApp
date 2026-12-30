import { dailyBreadTemplate } from "@/templates/bakery/daily-bread";
import { sweetStudioTemplate } from "@/templates/bakery/sweet-studio";
import { warmOvenTemplate } from "@/templates/bakery/warm-oven";
import type { BusinessTypeManifest } from "../types";

export const bakeryManifest: BusinessTypeManifest = {
  key: "bakery",
  name: "Bakery",
  shortLabel: "Bakery",
  tagline: "Menus, daily specials & custom cake orders",
  hubLabel: "Menu & Team",
  schedulePlaceholder: "e.g. Custom cake cut-off",
  adminLabels: {
    catalogueNav: "Menu",
    catalogueTitle: "Your Menu",
    catalogueSubtitle:
      "Update prices, weights, veg/eggless tags and mark sold-out items in one tap.",
    addItemLabel: "Add menu item",
    highlightsNav: "Today's Specials",
    highlightsTitle: "Today's Specials",
    highlightsSubtitle:
      "Keep regulars checking back every morning and share straight to WhatsApp status.",
    addHighlightLabel: "Post a special",
    highlightSingular: "special",
    requestsNav: "Cake Orders",
    requestsTitle: "Cake Orders & Enquiries",
    requestsSubtitle:
      "Every custom cake order and message from your website lands right here.",
    scheduleNav: "Hours & Cut-off",
    scheduleTitle: "Opening Hours & Cut-off",
    scheduleSubtitle:
      "Let customers know when ovens open and how early to pre-order custom cakes.",
    addScheduleLabel: "Add timing slot",
    teamNav: "Bakers",
    teamTitle: "Your Bakers",
    teamSubtitle:
      "Optional section — showcase the people behind your daily bakes, or hide it in Page Layout.",
    addTeamLabel: "Add baker",
    teamOptional: true,
    quickPostAction: "Post today's special",
    quickAddItemAction: "Add menu item",
  },
  catalogueSchema: {
    extraFieldKey: "weight",
    extraFieldLabel: "Weight / pack",
    extraFieldPlaceholder: "e.g. 500g, 1kg",
    tagFieldKey: "dietaryTag",
    tagLabel: "Dietary tag",
    tagOptions: ["Veg", "Eggless", "Contains egg"],
  },
  publicCopy: {
    primaryCta: "Order Cake",
    requestTitle: "Custom cake order",
    requestSubtitle:
      "Tell us the occasion, weight and flavour — we'll confirm availability on WhatsApp or call.",
    catalogueHeading: "Our Menu",
    catalogueSubheading: "Handmade daily. Availability updates fresh every morning.",
    highlightsHeading: "Today's Specials",
    scheduleHeading: "Opening Hours & Order Cut-off",
    teamHeading: "Our Bakers",
    quickInfoNote: "Same-day custom orders",
    extraRequestFields: [
      { key: "occasion", label: "Occasion", type: "text", placeholder: "Birthday, Anniversary…" },
      {
        key: "weight",
        label: "Weight",
        type: "select",
        options: ["500g", "1 kg", "1.5 kg", "2 kg", "3 kg+"],
      },
      { key: "flavour", label: "Flavour", type: "text", placeholder: "Chocolate Truffle, Red Velvet…" },
      { key: "eventDate", label: "Needed on", type: "date" },
    ],
  },
  showcase: {
    sampleSubdomain: "hk.elite.com",
    sampleBrand: "HK Bakery",
    sampleHeroTitle: "Today's specials",
    sampleHeroSubtitle: "Fresh from the oven. Order on WhatsApp.",
    sampleItems: ["Sourdough", "Butter buns", "Plum cake"],
    includedFeatures: [
      "Menu & daily specials board",
      "Custom cake enquiry form",
      "One-tap WhatsApp order button",
      "Gallery, hours & Google reviews",
    ],
  },
  assistantKeywords: ["bakery", "baker", "cake", "pastry", "patisserie", "bread", "sweet", "bake"],
  assistantPitch:
    "Each Bakery theme includes a menu, today's specials board, custom cake enquiry form, gallery and one-tap WhatsApp button.",
  themes: [
    {
      ...warmOvenTemplate,
      summary:
        "Classic cream and espresso palette with warm serif headings built for artisan bakeries.",
    },
    {
      ...sweetStudioTemplate,
      summary:
        "Soft pastel aesthetic with rounded cards and an interactive hero slider for patisseries.",
    },
    {
      ...dailyBreadTemplate,
      summary:
        "Airy, minimalist layout that keeps your daily loaves and pricing effortless to scan.",
    },
    {
      slug: "artisan-crust",
      name: "Artisan Crust",
      category: "bakery",
      description: "Deep cocoa and warm wheat tones; nav_2, full, tabs",
      summary:
        "Rich espresso and golden wheat styling made for sourdough bakeries and evening dessert bars.",
      layout: { navbar: "nav_2", hero: "full", catalog: "tabs" },
      typography: {
        headingFont: 'Georgia, "Times New Roman", serif',
        bodyFont: 'system-ui, -apple-system, sans-serif',
        headingTransform: "none",
        headingWeight: 700,
        letterSpacing: "-0.02em",
      },
      radius: "10px",
      colors: {
        bg: "#1f1814",
        surface: "#2a211b",
        surfaceAlt: "#362a22",
        text: "#f8f1e7",
        muted: "#c7b6a4",
        accent: "#d99b52",
        accentText: "#1f1814",
        border: "#46372d",
        heroBg: "#15100d",
        heroText: "#f8f1e7",
        heroBorder: "rgba(255, 255, 255, 0.16)",
      },
    },
    {
      slug: "obsidian-gold",
      name: "Obsidian Patisserie",
      category: "bakery",
      description: "Matte charcoal and champagne gold; nav_3, slider, list",
      summary:
        "Sleek luxury patisserie aesthetic with matte charcoal surfaces and warm champagne gold accents.",
      layout: { navbar: "nav_3", hero: "slider", catalog: "list" },
      typography: {
        headingFont: 'Georgia, "Times New Roman", serif',
        bodyFont: '"Inter", system-ui, sans-serif',
        headingTransform: "none",
        headingWeight: 600,
        letterSpacing: "-0.015em",
      },
      radius: "6px",
      colors: {
        bg: "#111214",
        surface: "#191b1f",
        surfaceAlt: "#23262c",
        text: "#f5f2eb",
        muted: "#a9a69d",
        accent: "#d4af6a",
        accentText: "#111214",
        border: "#2c3038",
        heroBg: "#0b0c0e",
        heroText: "#f5f2eb",
        heroBorder: "rgba(212, 175, 106, 0.25)",
      },
    },
    {
      slug: "pistachio",
      name: "Pistachio Cream",
      category: "bakery",
      description: "Botanical pistachio and buttercream; nav_2, split, tabs",
      summary:
        "Fresh modern dessert café palette blending soft pistachio green with crisp buttercream white.",
      layout: { navbar: "nav_2", hero: "split", catalog: "tabs" },
      typography: {
        headingFont: '"Inter", system-ui, sans-serif',
        bodyFont: '"Inter", system-ui, sans-serif',
        headingTransform: "none",
        headingWeight: 700,
        letterSpacing: "-0.025em",
      },
      radius: "14px",
      colors: {
        bg: "#f6f9f2",
        surface: "#ffffff",
        surfaceAlt: "#e6efe0",
        text: "#1f2c1c",
        muted: "#566852",
        accent: "#4d7c3f",
        accentText: "#ffffff",
        border: "#d3e0ca",
        heroBg: "#243b1e",
        heroText: "#f6f9f2",
        heroBorder: "rgba(255, 255, 255, 0.18)",
      },
    },
  ],
};

import type { TemplateConfig } from "@/types/template";

export const sweetStudioTemplate: TemplateConfig = {
  slug: "sweet-studio",
  name: "Sweet Studio",
  category: "bakery",
  description: "Pastel pink, rounded; nav_2, slider, tabs",
  layout: {
    navbar: "nav_2",
    hero: "slider",
    catalog: "tabs",
  },
  typography: {
    headingFont: '"Segoe UI", system-ui, -apple-system, sans-serif',
    bodyFont: '"Segoe UI", system-ui, -apple-system, sans-serif',
    headingTransform: "none",
    headingWeight: 700,
    letterSpacing: "-0.02em",
  },
  radius: "22px",
  colors: {
    bg: "#fff3f7",
    surface: "#ffffff",
    surfaceAlt: "#fde0ea",
    text: "#4e2234",
    muted: "#8a5a6e",
    accent: "#df588a",
    accentText: "#ffffff",
    border: "#f6cddc",
    heroBg: "#f9c5d8",
    heroText: "#4e2234",
    heroBorder: "rgba(78, 34, 52, 0.16)",
  },
};

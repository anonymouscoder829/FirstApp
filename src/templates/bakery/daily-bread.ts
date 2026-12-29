import type { TemplateConfig } from "@/types/template";

export const dailyBreadTemplate: TemplateConfig = {
  slug: "daily-bread",
  name: "Daily Bread",
  category: "bakery",
  description: "Off-white, minimal; nav_3, full, list",
  layout: {
    navbar: "nav_3",
    hero: "full",
    catalog: "list",
  },
  typography: {
    headingFont: '"Inter", "Segoe UI", system-ui, sans-serif',
    bodyFont: '"Inter", "Segoe UI", system-ui, sans-serif',
    headingTransform: "none",
    headingWeight: 500,
    letterSpacing: "-0.02em",
  },
  radius: "2px",
  colors: {
    bg: "#f7f6f2",
    surface: "#ffffff",
    surfaceAlt: "#eeece5",
    text: "#1d1c19",
    muted: "#6b665c",
    accent: "#6e5f4b",
    accentText: "#f7f6f2",
    border: "#ddd9ce",
    heroBg: "#24211d",
    heroText: "#f7f6f2",
    heroBorder: "rgba(255, 255, 255, 0.16)",
  },
};

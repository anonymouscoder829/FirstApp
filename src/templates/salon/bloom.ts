import type { TemplateConfig } from "@/types/template";

export const bloomTemplate: TemplateConfig = {
  slug: "bloom",
  name: "Bloom",
  category: "salon",
  description: "Blush and white, soft; nav_1, split, tabs",
  layout: {
    navbar: "nav_1",
    hero: "split",
    catalog: "tabs",
  },
  typography: {
    headingFont: 'Georgia, "Times New Roman", serif',
    bodyFont: '"Segoe UI", system-ui, -apple-system, sans-serif',
    headingTransform: "none",
    headingWeight: 600,
    letterSpacing: "-0.01em",
  },
  radius: "16px",
  colors: {
    bg: "#fdf4f6",
    surface: "#ffffff",
    surfaceAlt: "#f8e2e8",
    text: "#351b26",
    muted: "#7e5566",
    accent: "#9a3b61",
    accentText: "#ffffff",
    border: "#f0d4dc",
    heroBg: "#f5dce4",
    heroText: "#351b26",
    heroBorder: "rgba(53, 27, 38, 0.15)",
  },
};

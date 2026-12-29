import type { TemplateConfig } from "@/types/template";

export const balanceTemplate: TemplateConfig = {
  slug: "balance",
  name: "Balance",
  category: "gym",
  description: "Light and calm; nav_2, split, list",
  layout: {
    navbar: "nav_2",
    hero: "split",
    catalog: "list",
  },
  typography: {
    headingFont: '"Segoe UI", system-ui, -apple-system, sans-serif',
    bodyFont: '"Segoe UI", system-ui, -apple-system, sans-serif',
    headingTransform: "none",
    headingWeight: 600,
    letterSpacing: "-0.015em",
  },
  radius: "14px",
  colors: {
    bg: "#f2f6f3",
    surface: "#ffffff",
    surfaceAlt: "#e4ede7",
    text: "#1d2d27",
    muted: "#587066",
    accent: "#2d5f4e",
    accentText: "#ffffff",
    border: "#d5e2da",
    heroBg: "#dce8e0",
    heroText: "#1d2d27",
    heroBorder: "rgba(29, 45, 39, 0.16)",
  },
};

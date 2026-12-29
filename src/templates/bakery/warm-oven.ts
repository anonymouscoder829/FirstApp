import type { TemplateConfig } from "@/types/template";

export const warmOvenTemplate: TemplateConfig = {
  slug: "warm-oven",
  name: "Warm Oven",
  category: "bakery",
  description: "Brown and cream, serif; nav_1, split, grid",
  layout: {
    navbar: "nav_1",
    hero: "split",
    catalog: "grid",
  },
  typography: {
    headingFont: 'Georgia, "Times New Roman", Cambria, serif',
    bodyFont: 'Georgia, "Times New Roman", serif',
    headingTransform: "none",
    headingWeight: 700,
    letterSpacing: "-0.015em",
  },
  radius: "6px",
  colors: {
    bg: "#fbf5ec",
    surface: "#fffaf2",
    surfaceAlt: "#f1e4d0",
    text: "#3b2314",
    muted: "#755742",
    accent: "#7c3f1d",
    accentText: "#fffaf2",
    border: "#e3d1b8",
    heroBg: "#4a2c1d",
    heroText: "#fbf5ec",
    heroBorder: "rgba(255, 255, 255, 0.2)",
  },
};

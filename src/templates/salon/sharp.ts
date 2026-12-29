import type { TemplateConfig } from "@/types/template";

export const sharpTemplate: TemplateConfig = {
  slug: "sharp",
  name: "Sharp",
  category: "salon",
  description: "Charcoal and white; nav_3, slider, grid",
  layout: {
    navbar: "nav_3",
    hero: "slider",
    catalog: "grid",
  },
  typography: {
    headingFont: '"Inter", "Segoe UI", system-ui, sans-serif',
    bodyFont: '"Inter", "Segoe UI", system-ui, sans-serif',
    headingTransform: "none",
    headingWeight: 700,
    letterSpacing: "-0.025em",
  },
  radius: "4px",
  colors: {
    bg: "#ffffff",
    surface: "#f4f5f7",
    surfaceAlt: "#e6e8ec",
    text: "#1d2128",
    muted: "#5f6673",
    accent: "#232830",
    accentText: "#ffffff",
    border: "#dcdfe5",
    heroBg: "#1f232a",
    heroText: "#ffffff",
    heroBorder: "rgba(255, 255, 255, 0.18)",
  },
};

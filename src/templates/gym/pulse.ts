import type { TemplateConfig } from "@/types/template";

export const pulseTemplate: TemplateConfig = {
  slug: "pulse",
  name: "Pulse",
  category: "gym",
  description: "Dark with neon green; nav_1, slider, tabs",
  layout: {
    navbar: "nav_1",
    hero: "slider",
    catalog: "tabs",
  },
  typography: {
    headingFont: '"Inter", "Segoe UI", system-ui, sans-serif',
    bodyFont: '"Inter", "Segoe UI", system-ui, sans-serif',
    headingTransform: "none",
    headingWeight: 700,
    letterSpacing: "-0.025em",
  },
  radius: "12px",
  colors: {
    bg: "#0e1217",
    surface: "#161c24",
    surfaceAlt: "#1f2733",
    text: "#f2f5f7",
    muted: "#9aa5b4",
    accent: "#c4f82a",
    accentText: "#0e1217",
    border: "#283240",
    heroBg: "#121a14",
    heroText: "#f2f5f7",
    heroBorder: "rgba(255, 255, 255, 0.16)",
  },
};

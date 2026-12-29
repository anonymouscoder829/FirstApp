import type { TemplateConfig } from "@/types/template";

export const ironTemplate: TemplateConfig = {
  slug: "iron",
  name: "Iron",
  category: "gym",
  description: "Black and red, bold; nav_3, full, grid",
  layout: {
    navbar: "nav_3",
    hero: "full",
    catalog: "grid",
  },
  typography: {
    headingFont: '"Inter", "Segoe UI", Arial, sans-serif',
    bodyFont: '"Inter", "Segoe UI", system-ui, sans-serif',
    headingTransform: "uppercase",
    headingWeight: 800,
    letterSpacing: "0.02em",
  },
  radius: "4px",
  colors: {
    bg: "#0b0b0c",
    surface: "#151517",
    surfaceAlt: "#1e1e22",
    text: "#f4f4f5",
    muted: "#9ca3af",
    accent: "#e11d2a",
    accentText: "#ffffff",
    border: "#2a2a30",
    heroBg: "#180a0c",
    heroText: "#ffffff",
    heroBorder: "rgba(255, 255, 255, 0.18)",
  },
};

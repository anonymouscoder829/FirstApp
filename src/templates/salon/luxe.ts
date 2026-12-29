import type { TemplateConfig } from "@/types/template";

export const luxeTemplate: TemplateConfig = {
  slug: "luxe",
  name: "Luxe",
  category: "salon",
  description: "Black and gold, elegant; nav_2, full, list",
  layout: {
    navbar: "nav_2",
    hero: "full",
    catalog: "list",
  },
  typography: {
    headingFont: 'Georgia, "Times New Roman", Cambria, serif',
    bodyFont: '"Inter", "Segoe UI", system-ui, sans-serif',
    headingTransform: "none",
    headingWeight: 600,
    letterSpacing: "0.02em",
  },
  radius: "2px",
  colors: {
    bg: "#0c0a09",
    surface: "#151210",
    surfaceAlt: "#1f1b17",
    text: "#f7f3ea",
    muted: "#b3a691",
    accent: "#d4af57",
    accentText: "#0c0a09",
    border: "#30281e",
    heroBg: "#17120c",
    heroText: "#f7f3ea",
    heroBorder: "rgba(255, 255, 255, 0.18)",
  },
};

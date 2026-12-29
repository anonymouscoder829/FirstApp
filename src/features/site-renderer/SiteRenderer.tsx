import { buildThemeVars } from "@/lib/theme";
import type { SiteContent } from "@/types/site";
import type { TemplateConfig } from "@/types/template";
import { abouts } from "./blocks/about";
import { catalogs } from "./blocks/catalog";
import { contacts } from "./blocks/contact";
import { footers } from "./blocks/footer";
import { heroes } from "./blocks/hero";
import { navbars } from "./blocks/navbar";

interface SiteRendererProps {
  template: TemplateConfig;
  data: SiteContent;
}

export function SiteRenderer({ template, data }: SiteRendererProps) {
  const Navbar = navbars[template.layout.navbar];
  const Hero = heroes[template.layout.hero];
  const Catalog = catalogs[template.layout.catalog];
  const About = abouts[template.layout.about ?? "about_1"];
  const Contact = contacts[template.layout.contact ?? "contact_1"];
  const Footer = footers[template.layout.footer ?? "footer_1"];

  return (
    <div
      style={buildThemeVars(template)}
      className="min-h-screen bg-[var(--tpl-bg)] leading-[1.6] text-[var(--tpl-text)] [font-family:var(--tpl-body-font)]"
    >
      <Navbar template={template} data={data} />

      <main>
        <Hero template={template} data={data} />
        <Catalog template={template} data={data} />
        <About template={template} data={data} />
        <Contact template={template} data={data} />
      </main>

      <Footer template={template} data={data} />
    </div>
  );
}

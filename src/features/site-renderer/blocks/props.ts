import type { SiteContent } from "@/types/site";
import type { TemplateConfig } from "@/types/template";

export interface BlockProps {
  template: TemplateConfig;
  data: SiteContent;
}

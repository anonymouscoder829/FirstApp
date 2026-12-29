// Temporary preview route — delete src/app/preview and src/data/mocks once tenant routing is live.
import { notFound } from "next/navigation";
import { demoSites } from "@/data/mocks/demo-sites";
import { SiteRenderer } from "@/features/site-renderer";
import { categoryLabels, getTemplate, templates } from "@/templates";
import { PreviewFloatingBar } from "./PreviewFloatingBar";

interface PreviewPageProps {
  params: Promise<{
    category: string;
    slug: string;
  }>;
}

export function generateStaticParams() {
  return templates.map((tpl) => ({
    category: tpl.category,
    slug: tpl.slug,
  }));
}

export default async function TemplatePreviewPage({ params }: PreviewPageProps) {
  const { category, slug } = await params;
  const template = getTemplate(category, slug);

  if (!template) {
    notFound();
  }

  return (
    <>
      <SiteRenderer template={template} data={demoSites[template.category]} />

      <PreviewFloatingBar
        category={template.category}
        slug={template.slug}
        themeName={template.name}
        businessTypeLabel={categoryLabels[template.category]}
      />
    </>
  );
}

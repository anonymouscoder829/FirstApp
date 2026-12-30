import { notFound } from "next/navigation";
import { SectionEngineRenderer } from "@/features/site-renderer";
import { getBackend } from "@/server/db";
import { categoryLabels, getTemplate } from "@/templates";
import { PreviewFloatingBar } from "./PreviewFloatingBar";

export const dynamic = "force-dynamic";

interface PreviewPageProps {
  params: Promise<{
    category: string;
    slug: string;
  }>;
}

/**
 * Real Demo Parity Preview:
 * Renders the REAL database-backed `demo-<category>` tenant through the exact
 * same Plugin-Based Section Engine (`SectionEngineRenderer`) as live customer
 * sites, applying only the requested theme tokens (`slug`).
 */
export default async function TemplatePreviewPage({ params }: PreviewPageProps) {
  const { category, slug } = await params;
  const template = getTemplate(category, slug);

  if (!template) {
    notFound();
  }

  let storefront;
  try {
    storefront = await getBackend().getPublicStorefrontBySubdomain(
      `demo-${template.category}`
    );
  } catch {
    notFound();
  }

  return (
    <>
      <SectionEngineRenderer
        template={template}
        storefront={storefront}
        isPreview
      />

      <PreviewFloatingBar
        category={template.category}
        slug={template.slug}
        themeName={template.name}
        businessTypeLabel={categoryLabels[template.category]}
      />
    </>
  );
}

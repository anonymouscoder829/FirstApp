// Temporary preview route — delete src/app/preview and src/data/mocks once tenant routing is live.
import Link from "next/link";
import { notFound } from "next/navigation";
import { demoSites } from "@/data/mocks/demo-sites";
import { SiteRenderer } from "@/features/site-renderer";
import { getTemplate, templates } from "@/templates";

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

      <div className="fixed bottom-4 right-4 z-50 flex items-center gap-[0.65rem] rounded-full border border-[#2b313d] bg-[#0f1218] px-[0.85rem] py-[0.55rem] text-[0.78rem] text-white shadow-[0_10px_30px_rgba(0,0,0,0.28)]">
        <Link href="/preview" className="font-semibold text-[#e5b84b]">
          ← All templates
        </Link>
        <span className="text-[#6c7484]">|</span>
        <span>
          {template.category}/{template.slug}
        </span>
      </div>
    </>
  );
}

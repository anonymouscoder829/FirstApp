import { notFound } from "next/navigation";
import { SiteRenderer } from "@/features/site-renderer";
import { AppError } from "@/lib/api/errors";
import { getBackend } from "@/server/db";
import { mapStorefrontToSiteContent } from "@/server/services/storefront-mapper";
import { getTemplate, templatesByCategory } from "@/templates";
import type { BusinessCategory } from "@/types/template";

export const dynamic = "force-dynamic";

export default async function TenantSitePage({
  params,
}: {
  params: Promise<{ subdomain: string }>;
}) {
  const { subdomain } = await params;

  let storefront;
  try {
    storefront = await getBackend().getPublicStorefrontBySubdomain(subdomain);
  } catch (err) {
    if (err instanceof AppError && err.status === 503) {
      return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-[#f6f7f9] px-6 text-center text-[#111827]">
          <div className="max-w-md rounded-xl border border-[#e5e7eb] bg-white p-8 shadow-xs">
            <p className="text-[12px] font-medium uppercase tracking-wider text-[#6b7280]">
              503 · Temporarily unavailable
            </p>
            <h1 className="mt-2 text-[22px] font-semibold tracking-[-0.02em]">
              This website is paused
            </h1>
            <p className="mt-2 text-[14px] leading-relaxed text-[#525866]">
              This business page is currently inactive. Please check back later
              or contact the business owner directly.
            </p>
          </div>
        </main>
      );
    }
    notFound();
  }

  const content = mapStorefrontToSiteContent(storefront);
  const category = content.category as BusinessCategory;
  const template =
    getTemplate(category, storefront.tenant.themeSlug) ??
    templatesByCategory[category][0];

  return <SiteRenderer template={template} data={content} />;
}

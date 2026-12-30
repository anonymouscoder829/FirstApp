import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionEngineRenderer } from "@/features/site-renderer";
import { buildBrandIdentity } from "@/features/site-renderer/engine/business-copy";
import { AppError } from "@/lib/api/errors";
import { getBackend } from "@/server/db";
import { getTemplate, templatesByCategory } from "@/templates";
import type { BusinessCategory } from "@/types/template";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subdomain: string }>;
}): Promise<Metadata> {
  const { subdomain } = await params;
  try {
    const storefront = await getBackend().getPublicStorefrontBySubdomain(subdomain);
    const brand = buildBrandIdentity(storefront);
    const description =
      typeof storefront.tenant.seo?.description === "string"
        ? storefront.tenant.seo.description
        : `${brand.businessName} — official website.`;
    const icon = brand.faviconUrl ?? brand.primaryLogoUrl ?? undefined;
    const ogImage = brand.primaryLogoUrl ?? undefined;

    return {
      title: brand.businessName,
      description,
      icons: icon ? { icon } : undefined,
      openGraph: {
        title: brand.businessName,
        description,
        siteName: brand.businessName,
        ...(ogImage ? { images: [ogImage] } : {}),
      },
    };
  } catch {
    return { title: "Website unavailable" };
  }
}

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

  const category = (
    storefront.tenant.businessType === "gym" ||
    storefront.tenant.businessType === "salon"
      ? storefront.tenant.businessType
      : "bakery"
  ) as BusinessCategory;
  const template =
    getTemplate(category, storefront.tenant.themeSlug) ??
    templatesByCategory[category][0];

  const brand = buildBrandIdentity(storefront);
  const sameAs = [
    brand.socialLinks.instagram,
    brand.socialLinks.facebook,
    brand.socialLinks.youtube,
  ].filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: brand.businessName,
    ...(brand.primaryLogoUrl ? { logo: brand.primaryLogoUrl, image: brand.primaryLogoUrl } : {}),
    ...(brand.primaryPhone ? { telephone: brand.primaryPhone } : {}),
    ...(brand.email ? { email: brand.email } : {}),
    ...(brand.address ? { address: brand.address } : {}),
    ...(brand.hours ? { openingHours: brand.hours } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <SectionEngineRenderer
        template={template}
        storefront={storefront}
        isPreview={false}
      />
    </>
  );
}

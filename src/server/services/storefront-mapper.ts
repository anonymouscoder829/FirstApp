import type { PublicStorefrontData } from "@/server/db/contract";
import type { SiteContent } from "@/types/site";
import type { BusinessCategory } from "@/types/template";

const DEFAULT_CTA: Record<BusinessCategory, string> = {
  bakery: "Order Cake",
  gym: "Book Free Trial",
  salon: "Book Appointment",
};

/**
 * Projects live DB storefront records onto the existing `SiteContent` shape
 * consumed by `SiteRenderer`, without modifying any template or block files.
 */
export function mapStorefrontToSiteContent(
  data: PublicStorefrontData
): SiteContent {
  const category = (
    data.tenant.businessType === "gym" || data.tenant.businessType === "salon"
      ? data.tenant.businessType
      : "bakery"
  ) as BusinessCategory;

  const primaryBranch =
    data.branches.find((b) => b.isPrimary) ?? data.branches[0];

  const desktopSlides = data.slides.filter((s) => s.device === "desktop");
  const aboutHeading =
    data.aboutBlocks.find((b) => b.type === "heading")?.content ??
    `About ${data.tenant.businessName}`;
  const aboutText =
    data.aboutBlocks
      .filter((b) => b.type === "text")
      .map((b) => b.content)
      .join("\n\n") ||
    `Welcome to ${data.tenant.businessName}. Reach out by phone or WhatsApp for enquiries.`;

  return {
    category,
    businessName: data.tenant.businessName,
    subdomain: data.tenant.subdomain,
    tagline:
      data.tenant.announcementEnabled && data.tenant.announcement
        ? data.tenant.announcement
        : data.theme.name,
    aboutHeading,
    aboutText,
    ctaLabel: DEFAULT_CTA[category],
    navLinks: [
      { label: "Offerings", href: "#catalog" },
      { label: "About", href: "#about" },
      { label: "Contact", href: "#contact" },
    ],
    slides:
      desktopSlides.length > 0
        ? desktopSlides.map((s) => ({
            eyebrow: s.eyebrow,
            title: s.title,
            subtitle: s.subtitle,
            ctaLabel: s.ctaLabel,
            gradient:
              s.gradient ||
              "linear-gradient(135deg, rgba(17,24,39,0.92), rgba(55,65,81,0.88))",
          }))
        : [
            {
              eyebrow: data.tenant.businessName,
              title: data.tenant.businessName,
              subtitle:
                data.tenant.announcement ||
                "Quality service tailored for our local community.",
              ctaLabel: DEFAULT_CTA[category],
              gradient:
                "linear-gradient(135deg, rgba(17,24,39,0.92), rgba(55,65,81,0.88))",
            },
          ],
    catalogHeading:
      category === "gym"
        ? "Plans & Pricing"
        : category === "salon"
          ? "Services"
          : "Our Menu",
    catalogSubheading: "Freshly updated by the business owner.",
    items: data.catalogue.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      price: item.price,
      description: item.description,
      badge: item.badge,
    })),
    highlights: data.highlights.map((h) => ({
      label: h.title,
      value: h.priceTag || h.body,
    })),
    contact: {
      address: primaryBranch?.address ?? "",
      phone: primaryBranch?.phone ?? "",
      hours: primaryBranch?.hours ?? "",
      whatsapp: primaryBranch?.whatsappNumber || primaryBranch?.phone || "",
    },
  };
}

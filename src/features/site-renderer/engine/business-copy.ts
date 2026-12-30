import type { PublicStorefrontData } from "@/server/db/contract";
import type { BusinessCategory } from "@/types/template";
import type { BrandIdentity, SectionCopyConfig } from "./types";

export const BUSINESS_COPY: Record<BusinessCategory, SectionCopyConfig> = {
  bakery: {
    primaryCta: "Order Cake",
    requestTitle: "Custom cake order",
    requestSubtitle:
      "Tell us the occasion, weight and flavour — we'll confirm availability on WhatsApp or call.",
    catalogueHeading: "Our Menu",
    catalogueSubheading: "Handmade daily. Availability updates fresh every morning.",
    highlightsHeading: "Today's Specials",
    scheduleHeading: "Opening Hours & Order Cut-off",
    teamHeading: "Our Bakers",
    quickInfoNote: "Same-day custom orders",
    extraRequestFields: [
      { key: "occasion", label: "Occasion", type: "text", placeholder: "Birthday, Anniversary…" },
      {
        key: "weight",
        label: "Weight",
        type: "select",
        options: ["500g", "1 kg", "1.5 kg", "2 kg", "3 kg+"],
      },
      { key: "flavour", label: "Flavour", type: "text", placeholder: "Chocolate Truffle, Red Velvet…" },
      { key: "eventDate", label: "Needed on", type: "date" },
    ],
  },
  gym: {
    primaryCta: "Book Free Trial",
    requestTitle: "Book a free trial session",
    requestSubtitle:
      "Pick your goal and preferred batch time. Our front desk will confirm your visit shortly.",
    catalogueHeading: "Plans & Pricing",
    catalogueSubheading: "Straightforward memberships built for steady progress.",
    highlightsHeading: "Weekly Offers",
    scheduleHeading: "Class & Batch Timetable",
    teamHeading: "Coaches & Trainers",
    quickInfoNote: "Free trial sessions open",
    extraRequestFields: [
      {
        key: "goal",
        label: "Fitness goal",
        type: "select",
        options: ["Fat loss", "Strength & muscle", "General fitness", "Personal training"],
      },
      {
        key: "preferredSlot",
        label: "Preferred time",
        type: "select",
        options: ["Morning (6 AM – 10 AM)", "Midday (11 AM – 4 PM)", "Evening (5 PM – 9 PM)"],
      },
      { key: "visitDate", label: "Preferred date", type: "date" },
    ],
  },
  salon: {
    primaryCta: "Book Appointment",
    requestTitle: "Request an appointment",
    requestSubtitle:
      "Choose your service and preferred day. We'll confirm your exact slot by call or WhatsApp.",
    catalogueHeading: "Service Menu",
    catalogueSubheading: "Transparent pricing and durations for every treatment.",
    highlightsHeading: "Offers & Packages",
    scheduleHeading: "Working Hours",
    teamHeading: "Our Stylists",
    quickInfoNote: "Walk-ins & bookings",
    extraRequestFields: [
      { key: "service", label: "Service", type: "text", placeholder: "Haircut, Bridal Makeup, Facial…" },
      { key: "stylist", label: "Preferred stylist (optional)", type: "text", placeholder: "Any available" },
      { key: "preferredDate", label: "Preferred date", type: "date" },
    ],
  },
};

/**
 * Single source of truth for spreading business identity fields (logo, name,
 * address, contacts, socials) consistently across every section and SEO tags.
 */
export function buildBrandIdentity(data: PublicStorefrontData): BrandIdentity {
  const primaryBranch =
    data.branches.find((b) => b.isPrimary) ?? data.branches[0];

  return {
    businessName: data.tenant.businessName,
    logoText: data.tenant.logoText || data.tenant.businessName,
    headerLogoUrl: data.tenant.headerLogoUrl,
    primaryLogoUrl: data.tenant.primaryLogoUrl,
    faviconUrl: data.tenant.faviconUrl,
    address: primaryBranch?.address ?? "",
    primaryPhone: primaryBranch?.phone ?? "",
    secondaryPhone: primaryBranch?.secondaryPhone ?? "",
    email: primaryBranch?.email ?? "",
    whatsappNumber:
      primaryBranch?.whatsappNumber || primaryBranch?.phone || "",
    hours: primaryBranch?.hours ?? "",
    orderCutoffNote: primaryBranch?.orderCutoffNote ?? "",
    mapUrl: primaryBranch?.mapUrl ?? null,
    socialLinks: {
      facebook: primaryBranch?.socialLinks?.facebook || undefined,
      instagram: primaryBranch?.socialLinks?.instagram || undefined,
      youtube: primaryBranch?.socialLinks?.youtube || undefined,
    },
  };
}

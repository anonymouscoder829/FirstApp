import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { MarketingFooter } from "@/features/marketing/components/MarketingFooter";
import { MarketingHeader } from "@/features/marketing/components/MarketingHeader";

export const metadata: Metadata = {
  title: `Terms of Service — ${siteConfig.name}`,
  description: "Terms of service for using Elite business websites.",
};

const SECTIONS = [
  {
    title: "1. Platform overview",
    body: `${siteConfig.name} provides ready-made websites hosted on subdomains (and optional custom domains on eligible plans) with a tenant admin panel for managing business content and customer enquiries.`,
  },
  {
    title: "2. Subscriptions & billing",
    body: "Plans are billed directly on a monthly or yearly basis. Subscription fees are collected outside the platform. No online payment gateway or commission is charged on customer enquiries submitted through a tenant website.",
  },
  {
    title: "3. Account status & suspension",
    body: "If a subscription is unpaid or suspended for policy violations, the associated website may display a temporarily unavailable page (HTTP 503) until the account is reactivated.",
  },
  {
    title: "4. Content responsibility",
    body: "Business owners are responsible for the accuracy and legality of text, prices, images, videos and contact information published through their admin panel.",
  },
  {
    title: "5. Reserved subdomain names",
    body: "Subdomain names such as www, admin, super, api, app, demo and the demo- prefix are reserved for platform operation and demonstrations.",
  },
];

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#111319]">
      <MarketingHeader />

      <main className="mx-auto w-full max-w-[780px] flex-1 px-5 py-14 sm:px-8 sm:py-20">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-[0.82rem] font-semibold text-[#5d6470] transition-colors hover:text-[#111319]"
        >
          ← Back to home
        </Link>

        <p className="mb-2 text-[13px] font-medium text-[#6b7280]">Legal</p>
        <h1 className="mb-4 text-[2.15rem] font-semibold tracking-[-0.03em] text-[#111827]">
          Terms of Service
        </h1>

        <div className="mb-8 rounded-lg border border-[#e5e7eb] bg-[#fafafa] px-4 py-3 text-[13px] text-[#525866]">
          Draft wording — final legal copy should be reviewed before commercial
          launch.
        </div>

        <div className="flex flex-col gap-7">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="mb-2 text-[1.08rem] font-bold text-[#111319]">
                {section.title}
              </h2>
              <p className="text-[0.9rem] leading-[1.68] text-[#4a5160]">
                {section.body}
              </p>
            </section>
          ))}
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}

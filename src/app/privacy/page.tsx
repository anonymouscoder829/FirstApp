import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { MarketingFooter } from "@/features/marketing/components/MarketingFooter";
import { MarketingHeader } from "@/features/marketing/components/MarketingHeader";

export const metadata: Metadata = {
  title: `Privacy Policy — ${siteConfig.name}`,
  description: "How Elite handles demo requests and website enquiry data.",
};

const SECTIONS = [
  {
    title: "1. Information we collect",
    body: "When you request a demo on this site, we collect the details you submit such as your name, phone number, business type and optional business name. Tenant websites also collect enquiries submitted by their own customers.",
  },
  {
    title: "2. How information is used",
    body: "Demo request details are used solely to contact you, walk through a relevant theme and set up your website if you choose to proceed. Customer enquiry data submitted on a business website belongs to that business and is shown in its private admin inbox.",
  },
  {
    title: "3. Data isolation & security",
    body: "Each business website operates within its own tenant scope with host-only session cookies so one business session cannot access another business account.",
  },
  {
    title: "4. Contact & data requests",
    body: "To request correction or removal of a demo enquiry you submitted, reach out through our demo callback form and reference your submitted phone number.",
  },
];

export default function PrivacyPage() {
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
          Privacy Policy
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

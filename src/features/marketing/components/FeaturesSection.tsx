import { marketingFeatures } from "../data/landing-content";
import type { FeatureItem } from "@/types/marketing";
import { AdminPlayground } from "./AdminPlayground";

function FeatureIcon({ icon }: { icon: FeatureItem["icon"] }) {
  const cls = "h-[18px] w-[18px] text-[#374151]";
  switch (icon) {
    case "globe":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
          <path d="M2 12h20" />
        </svg>
      );
    case "layout":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect width="18" height="18" x="3" y="3" rx="2" />
          <path d="M3 9h18" />
          <path d="M9 21V9" />
        </svg>
      );
    case "inbox":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
          <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
        </svg>
      );
    case "media":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      );
    case "star":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
  }
}

export function FeaturesSection() {
  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
        <div className="mb-12 max-w-[560px]">
          <p className="mb-2 text-[13px] font-medium text-[#6b7280]">
            Included on every site
          </p>
          <h2 className="mb-3 text-[clamp(1.7rem,3vw,2.15rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-[#111827]">
            Everything a local business needs
          </h2>
          <p className="text-[15px] leading-[1.6] text-[#525866]">
            No plugins to maintain or extra tools to stitch together.
          </p>
        </div>

        {/* Clean borderless editorial feature grid */}
        <div className="grid grid-cols-1 gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {marketingFeatures.map((feature) => (
            <div key={feature.title}>
              <div className="mb-3.5 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#e5e7eb] bg-[#fafafa]">
                <FeatureIcon icon={feature.icon} />
              </div>
              <h3 className="mb-1.5 text-[15px] font-semibold tracking-[-0.01em] text-[#111827]">
                {feature.title}
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#525866]">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Interactive Split-Screen Admin Panel Playground */}
        <AdminPlayground />
      </div>
    </section>
  );
}

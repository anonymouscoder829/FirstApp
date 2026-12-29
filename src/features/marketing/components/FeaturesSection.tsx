import { marketingFeatures } from "../data/landing-content";
import type { FeatureItem } from "@/types/marketing";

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

        {/* Light, product-authentic Admin Panel Spotlight */}
        <div className="mt-16 grid grid-cols-1 items-center gap-10 rounded-2xl border border-[#e6e8ec] bg-[#fafafa] p-7 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <p className="mb-2 text-[13px] font-medium text-[#6b7280]">
              Tenant admin panel
            </p>
            <h3 className="mb-3 text-[clamp(1.4rem,2.4vw,1.75rem)] font-semibold leading-[1.2] tracking-[-0.025em] text-[#111827]">
              Update your site yourself in under a minute
            </h3>
            <p className="mb-6 text-[14.5px] leading-[1.65] text-[#525866]">
              Every client receives a private dashboard at{" "}
              <span className="font-mono text-[13px] text-[#111827]">
                yourname.elite.com/admin
              </span>
              . Turn sections on or off, update daily specials, check enquiries
              and share your site QR code right from your phone.
            </p>
            <ul className="flex flex-col gap-2 text-[13.5px] text-[#374151]">
              {[
                "Show, hide or reorder page sections",
                "Post today's specials & weekly offers",
                "Manage photos & YouTube videos",
                "Built-in QR code for your counter",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <svg
                    className="h-4 w-4 shrink-0 text-[#111827]"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Crisp light mockup mirroring the real admin console language */}
          <div
            className="overflow-hidden rounded-xl border border-[#e2e5ec] bg-white shadow-[0_12px_36px_-18px_rgba(17,24,39,0.14)]"
            aria-label="Illustration of the tenant admin panel"
          >
            <div className="flex items-center justify-between border-b border-[#eceef2] bg-[#fafbfc] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[12px] font-medium text-[#111827]">
                  hk.elite.com/admin
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#067647]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#12b76a]" />
                Live
              </span>
            </div>

            <div className="grid grid-cols-1 divide-y divide-[#f1f3f5] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
              <div className="p-4">
                <p className="text-[11.5px] text-[#6b7280]">
                  Today&apos;s specials
                </p>
                <p className="mt-1 text-[13.5px] font-medium text-[#111827]">
                  Cardamom buns &amp; plum cake
                </p>
                <p className="mt-1 text-[11.5px] text-[#6b7280]">
                  Updated this morning
                </p>
              </div>
              <div className="p-4">
                <p className="text-[11.5px] text-[#6b7280]">Enquiry inbox</p>
                <p className="mt-1 text-[13.5px] font-medium text-[#111827]">
                  Custom cake &amp; call requests
                </p>
                <p className="mt-1 text-[11.5px] text-[#6b7280]">
                  Saved with phone &amp; time
                </p>
              </div>
            </div>

            <div className="border-t border-[#eceef2] px-4 py-3.5">
              <p className="mb-2.5 text-[11.5px] font-medium text-[#6b7280]">
                Homepage sections
              </p>
              <div className="divide-y divide-[#f3f4f6] text-[12.5px]">
                {[
                  { name: "Hero slideshow", on: true },
                  { name: "Menu / Services", on: true },
                  { name: "Gallery & videos", on: true },
                  { name: "Announcement bar", on: false },
                ].map((section) => (
                  <div
                    key={section.name}
                    className="flex items-center justify-between py-2"
                  >
                    <span
                      className={
                        section.on
                          ? "font-medium text-[#111827]"
                          : "text-[#868c98]"
                      }
                    >
                      {section.name}
                    </span>
                    <span
                      className={
                        section.on
                          ? "inline-flex h-[18px] w-[32px] items-center justify-end rounded-full bg-[#111827] p-[2px]"
                          : "inline-flex h-[18px] w-[32px] items-center justify-start rounded-full bg-[#d4d4d8] p-[2px]"
                      }
                      aria-hidden="true"
                    >
                      <span className="h-[14px] w-[14px] rounded-full bg-white" />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

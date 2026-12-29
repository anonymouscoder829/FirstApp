import Link from "next/link";
import { siteConfig } from "@/config/site";

export function MarketingFooter() {
  return (
    <footer className="border-t border-[#e5e7eb] bg-white pb-10 pt-14 text-[#111827]">
      <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Link
              href="/"
              className="mb-3 inline-flex items-center gap-2 text-[15px] font-semibold tracking-[-0.02em] text-[#111827]"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#111318]">
                <span className="block h-2 w-2 rotate-45 rounded-[1px] bg-[#e5b84b]" />
              </span>
              <span>{siteConfig.name}</span>
            </Link>
            <p className="max-w-[290px] text-[13.5px] leading-[1.6] text-[#6b7280]">
              Ready-made subdomain websites for bakeries, gyms and salons — set
              up by our team and managed from your own admin panel.
            </p>
          </div>

          <div>
            <p className="mb-3 text-[12px] font-semibold text-[#111827]">
              Product
            </p>
            <ul className="flex flex-col gap-2.5">
              {siteConfig.footerLinks.product.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[13px] text-[#6b7280] transition-colors hover:text-[#111827]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-3 text-[12px] font-semibold text-[#111827]">
              Business types
            </p>
            <ul className="flex flex-col gap-2.5">
              {siteConfig.footerLinks.businessTypes.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[13px] text-[#6b7280] transition-colors hover:text-[#111827]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-3 text-[12px] font-semibold text-[#111827]">
              Legal &amp; contact
            </p>
            <ul className="flex flex-col gap-2.5">
              {siteConfig.footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[13px] text-[#6b7280] transition-colors hover:text-[#111827]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 border-t border-[#f1f3f5] pt-6 text-[12.5px] text-[#6b7280] sm:flex-row sm:items-center">
          <p>{siteConfig.copyright}</p>
          <p>Websites for local businesses</p>
        </div>
      </div>
    </footer>
  );
}

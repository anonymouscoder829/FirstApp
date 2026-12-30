import { siteConfig } from "@/config/site";
import { buildTelHref, buildWhatsAppHref } from "../../engine/sanitize";
import type { SectionComponentProps, SectionPlugin } from "../../engine/types";
import { BrandLogo } from "./BrandLogo";
import { SocialLinksRow } from "./SocialIcons";

function FooterSection({ ctx }: SectionComponentProps) {
  const { brand, navLinks, storefront } = ctx;
  const logoSrc = brand.primaryLogoUrl ?? brand.headerLogoUrl;
  const hideBranding = Boolean(storefront.effectiveFeatures.remove_branding);
  const telHref = buildTelHref(brand.primaryPhone);
  const waHref = buildWhatsAppHref(brand.whatsappNumber);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[var(--tpl-bg)] pb-24 pt-12 text-[var(--tpl-text)] md:pb-10">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
        <div className="grid grid-cols-1 gap-8 pb-8 md:grid-cols-[1.3fr_0.7fr_1fr]">
          {/* Brand identity column */}
          <div className="flex flex-col gap-3">
            <a href="#top" className="inline-flex w-fit items-center">
              <BrandLogo
                src={logoSrc}
                alt={brand.businessName}
                wordmark={brand.logoText}
              />
            </a>
            {brand.address && (
              <p className="max-w-[340px] text-[13.5px] leading-[1.6] text-[var(--tpl-muted)]">
                {brand.address}
              </p>
            )}
            <SocialLinksRow links={brand.socialLinks} className="mt-1" />
          </div>

          {/* Quick links */}
          <div>
            <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--tpl-muted)]">
              Explore
            </p>
            <ul className="flex flex-col gap-2 text-[13.5px]">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-[var(--tpl-muted)] transition-colors hover:text-[var(--tpl-text)]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct contact */}
          <div>
            <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--tpl-muted)]">
              Reach us
            </p>
            <div className="flex flex-col gap-2 text-[13.5px] text-[var(--tpl-muted)]">
              {telHref && (
                <a href={telHref} className="hover:text-[var(--tpl-text)]">
                  {brand.primaryPhone}
                </a>
              )}
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[var(--tpl-text)]"
                >
                  WhatsApp chat ↗
                </a>
              )}
              {brand.email && (
                <a
                  href={`mailto:${brand.email}`}
                  className="hover:text-[var(--tpl-text)]"
                >
                  {brand.email}
                </a>
              )}
              {brand.hours && <p>{brand.hours}</p>}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--tpl-border)] pt-6 text-[12.5px] text-[var(--tpl-muted)]">
          <p>
            © {year} {brand.businessName}. All rights reserved.
          </p>
          {!hideBranding && (
            <p>
              Powered by{" "}
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--tpl-text)] hover:underline"
              >
                {siteConfig.name}
              </a>
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}

export const footerPlugin: SectionPlugin = {
  key: "footer",
  scope: "core",
  required: true,
  positionLock: "bottom",
  showWhenEmpty: true,
  hasContent: () => true,
  Component: FooterSection,
};

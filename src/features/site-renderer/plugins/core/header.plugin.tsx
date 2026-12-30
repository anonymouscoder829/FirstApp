"use client";

import { useState } from "react";
import { buildTelHref } from "../../engine/sanitize";
import type { SectionComponentProps, SectionPlugin } from "../../engine/types";
import { BrandLogo } from "./BrandLogo";

function HeaderSection({ ctx }: SectionComponentProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { brand, copy, navLinks, template } = ctx;
  const logoSrc = brand.headerLogoUrl ?? brand.primaryLogoUrl;
  const telHref = buildTelHref(brand.primaryPhone);
  const variant = template.layout.navbar;

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--tpl-border)] bg-[var(--tpl-surface)]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1160px] items-center justify-between gap-4 px-5 sm:px-6">
        {/* Left brand logo (or center on nav_2) */}
        {variant === "nav_2" ? (
          <>
            <nav className="hidden flex-1 items-center gap-5 md:flex" aria-label="Primary">
              {navLinks.slice(0, 3).map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-[13.5px] font-medium text-[var(--tpl-muted)] transition-colors hover:text-[var(--tpl-text)]"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <a href="#top" className="inline-flex min-w-0 items-center justify-center">
              <BrandLogo
                src={logoSrc}
                alt={brand.businessName}
                wordmark={brand.logoText}
                eager
              />
            </a>

            <div className="hidden flex-1 items-center justify-end gap-3 md:flex">
              {telHref && (
                <a
                  href={telHref}
                  className="text-[13px] font-medium text-[var(--tpl-muted)] transition-colors hover:text-[var(--tpl-text)]"
                >
                  {brand.primaryPhone}
                </a>
              )}
              <a
                href="#contact"
                className="inline-flex h-9 shrink-0 items-center rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)] px-4 text-[13px] font-semibold text-[var(--tpl-accent-text)] transition-opacity hover:opacity-90"
              >
                {copy.primaryCta}
              </a>
            </div>
          </>
        ) : (
          <>
            <a href="#top" className="inline-flex min-w-0 items-center gap-2.5">
              <BrandLogo
                src={logoSrc}
                alt={brand.businessName}
                wordmark={brand.logoText}
                eager
              />
            </a>

            {variant === "nav_1" && (
              <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="text-[13.5px] font-medium text-[var(--tpl-muted)] transition-colors hover:text-[var(--tpl-text)]"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            )}

            <div className="hidden items-center gap-3 md:flex">
              {variant === "nav_3" &&
                navLinks.slice(0, 3).map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="text-[13px] font-medium text-[var(--tpl-muted)] transition-colors hover:text-[var(--tpl-text)]"
                  >
                    {link.label}
                  </a>
                ))}
              {telHref && (
                <a
                  href={telHref}
                  className="hidden text-[13px] font-medium text-[var(--tpl-muted)] hover:text-[var(--tpl-text)] lg:inline"
                >
                  {brand.primaryPhone}
                </a>
              )}
              <a
                href="#contact"
                className="inline-flex h-9 shrink-0 items-center rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)] px-4 text-[13px] font-semibold text-[var(--tpl-accent-text)] transition-opacity hover:opacity-90"
              >
                {copy.primaryCta}
              </a>
            </div>
          </>
        )}

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] text-[var(--tpl-text)] md:hidden"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {menuOpen ? (
              <>
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </>
            ) : (
              <>
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="18" y2="18" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* Mobile slide-down nav */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[var(--tpl-border)] bg-[var(--tpl-surface)] px-5 pb-4 pt-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-[var(--tpl-radius)] px-3 py-2 text-[14px] font-medium text-[var(--tpl-text)] hover:bg-[var(--tpl-surface-alt)]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex h-10 items-center justify-center rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)] px-4 text-[13.5px] font-semibold text-[var(--tpl-accent-text)]"
            >
              {copy.primaryCta}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}

export const headerPlugin: SectionPlugin = {
  key: "header",
  scope: "core",
  required: true,
  positionLock: "top",
  showWhenEmpty: true,
  hasContent: () => true,
  Component: HeaderSection,
};

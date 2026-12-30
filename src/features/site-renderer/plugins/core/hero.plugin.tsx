"use client";

import { useEffect, useState } from "react";
import { buildWhatsAppHref } from "../../engine/sanitize";
import type { SectionComponentProps, SectionPlugin } from "../../engine/types";

function HeroSection({ ctx }: SectionComponentProps) {
  const { storefront, template, brand, copy } = ctx;
  const desktopSlides = storefront.slides.filter((s) => s.device === "desktop");
  const mobileSlides = storefront.slides.filter((s) => s.device === "mobile");

  const slides =
    desktopSlides.length > 0
      ? desktopSlides
      : mobileSlides.length > 0
        ? mobileSlides
        : [
            {
              id: "default-hero",
              device: "desktop" as const,
              eyebrow: brand.businessName,
              title: brand.businessName,
              subtitle:
                storefront.tenant.announcement ||
                "Freshly crafted for our local community. Reach us anytime on call or WhatsApp.",
              ctaLabel: copy.primaryCta,
              gradient:
                "linear-gradient(135deg, var(--tpl-hero-bg), rgba(0,0,0,0.65))",
              imageUrl: null,
              enabled: true,
            },
          ];

  const [index, setIndex] = useState(0);
  const intervalMs = Math.max(2, storefront.tenant.slideshowIntervalSec || 5) * 1000;

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [slides.length, intervalMs]);

  const safeIdx = index % slides.length;
  const current = slides[safeIdx]!;
  // Prefer dedicated mobile slide image on <640px viewports when available
  const mobileMatch =
    mobileSlides[safeIdx]?.imageUrl ?? mobileSlides[0]?.imageUrl ?? null;
  const desktopImage = current.imageUrl;
  const hasAnyImage = Boolean(desktopImage || mobileMatch);

  const waHref = buildWhatsAppHref(
    brand.whatsappNumber,
    `Hi ${brand.businessName}, I'd like to enquire.`
  );
  const heroVariant = template.layout.hero;

  const renderResponsiveImage = (className: string) => {
    if (mobileMatch && desktopImage && mobileMatch !== desktopImage) {
      return (
        <>
          <img
            src={mobileMatch}
            alt={current.title}
            loading={safeIdx === 0 ? "eager" : "lazy"}
            className={`${className} sm:hidden`}
          />
          <img
            src={desktopImage}
            alt={current.title}
            loading={safeIdx === 0 ? "eager" : "lazy"}
            className={`${className} hidden sm:block`}
          />
        </>
      );
    }
    const single = desktopImage ?? mobileMatch;
    if (!single) return null;
    return (
      <img
        src={single}
        alt={current.title}
        loading={safeIdx === 0 ? "eager" : "lazy"}
        className={className}
      />
    );
  };

  if (heroVariant === "split") {
    return (
      <section
        id="top"
        className="border-b border-[var(--tpl-border)] bg-[var(--tpl-hero-bg)] text-[var(--tpl-hero-text)]"
      >
        <div className="mx-auto grid max-w-[1160px] grid-cols-1 items-center gap-10 px-5 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:py-20">
          <div>
            {current.eyebrow && (
              <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em] opacity-80">
                {current.eyebrow}
              </p>
            )}
            <h1 className="text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.08] [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)] [letter-spacing:var(--tpl-letter-spacing)] [text-transform:var(--tpl-heading-transform)]">
              {current.title}
            </h1>
            {current.subtitle && (
              <p className="mt-4 max-w-[540px] text-[15.5px] leading-[1.65] opacity-85 sm:text-[16.5px]">
                {current.subtitle}
              </p>
            )}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#contact"
                className="inline-flex h-11 items-center rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)] px-6 text-[14px] font-semibold text-[var(--tpl-accent-text)] transition-opacity hover:opacity-90"
              >
                {current.ctaLabel || copy.primaryCta}
              </a>
              <a
                href="#catalogue"
                className="inline-flex h-11 items-center rounded-[var(--tpl-radius)] border border-[var(--tpl-hero-border)] px-5 text-[14px] font-medium text-[var(--tpl-hero-text)] transition-colors hover:bg-white/10"
              >
                {copy.catalogueHeading}
              </a>
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center px-2 text-[13.5px] font-medium underline underline-offset-4 opacity-90 hover:opacity-100"
                >
                  WhatsApp
                </a>
              )}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[var(--tpl-radius)] border border-[var(--tpl-hero-border)] bg-black/15">
            {hasAnyImage ? (
              renderResponsiveImage("aspect-[4/3] w-full object-cover")
            ) : (
              <div
                className="flex aspect-[4/3] flex-col justify-between p-7 sm:p-8"
                style={{ background: current.gradient || "var(--tpl-hero-bg)" }}
              >
                {brand.primaryLogoUrl ? (
                  <img
                    src={brand.primaryLogoUrl}
                    alt={brand.businessName}
                    loading="eager"
                    className="h-12 w-auto max-w-[160px] object-contain"
                  />
                ) : (
                  <span className="text-[12px] font-semibold uppercase tracking-[0.12em] opacity-75">
                    {brand.businessName}
                  </span>
                )}
                <div>
                  {brand.hours && (
                    <p className="text-[13px] opacity-85">{brand.hours}</p>
                  )}
                  {brand.address && (
                    <p className="mt-1 text-[13px] opacity-70">{brand.address}</p>
                  )}
                </div>
              </div>
            )}

            {slides.length > 1 && (
              <div className="absolute bottom-3.5 right-3.5 flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1.5 backdrop-blur-sm">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Slide ${i + 1}`}
                    onClick={() => setIndex(i)}
                    className={`h-2 cursor-pointer rounded-full transition-all ${
                      i === safeIdx ? "w-5 bg-white" : "w-2 bg-white/50"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  // Full / Slider variants
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[var(--tpl-border)] bg-[var(--tpl-hero-bg)] text-[var(--tpl-hero-text)]"
      style={{ background: hasAnyImage ? undefined : current.gradient || undefined }}
    >
      {hasAnyImage && (
        <>
          {renderResponsiveImage("absolute inset-0 h-full w-full object-cover")}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/45 to-black/30" />
        </>
      )}

      <div
        className={`relative mx-auto flex min-h-[420px] max-w-[1160px] flex-col justify-center px-5 py-16 sm:min-h-[480px] sm:px-6 ${
          heroVariant === "full" ? "items-center text-center" : "items-start text-left"
        }`}
      >
        {current.eyebrow && (
          <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.16em] opacity-85">
            {current.eyebrow}
          </p>
        )}
        <h1 className="max-w-[780px] text-[clamp(2.1rem,5vw,3.8rem)] leading-[1.06] [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)] [letter-spacing:var(--tpl-letter-spacing)] [text-transform:var(--tpl-heading-transform)]">
          {current.title}
        </h1>
        {current.subtitle && (
          <p className="mt-4 max-w-[580px] text-[15.5px] leading-[1.65] opacity-90 sm:text-[17px]">
            {current.subtitle}
          </p>
        )}
        <div
          className={`mt-8 flex flex-wrap items-center gap-3 ${
            heroVariant === "full" ? "justify-center" : ""
          }`}
        >
          <a
            href="#contact"
            className="inline-flex h-11 items-center rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)] px-6 text-[14px] font-semibold text-[var(--tpl-accent-text)] transition-opacity hover:opacity-90"
          >
            {current.ctaLabel || copy.primaryCta}
          </a>
          <a
            href="#catalogue"
            className="inline-flex h-11 items-center rounded-[var(--tpl-radius)] border border-[var(--tpl-hero-border)] px-5 text-[14px] font-medium text-[var(--tpl-hero-text)] transition-colors hover:bg-white/10"
          >
            {copy.catalogueHeading}
          </a>
        </div>

        {slides.length > 1 && (
          <div className="mt-9 flex items-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-2 cursor-pointer rounded-full transition-all ${
                  i === safeIdx ? "w-7 bg-[var(--tpl-accent)]" : "w-2 bg-white/45 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export const heroPlugin: SectionPlugin = {
  key: "hero",
  scope: "core",
  showWhenEmpty: true,
  hasContent: () => true,
  Component: HeroSection,
};

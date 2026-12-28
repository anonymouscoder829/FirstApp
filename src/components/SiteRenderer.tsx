"use client";

import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import type { DemoSiteData, TemplateConfig } from "@/templates/types";

interface SiteRendererProps {
  template: TemplateConfig;
  data: DemoSiteData;
}

export default function SiteRenderer({ template, data }: SiteRendererProps) {
  const [slideIndex, setSlideIndex] = useState(0);

  const categories = useMemo(
    () => Array.from(new Set(data.items.map((item) => item.category))),
    [data.items]
  );

  const [activeCategory, setActiveCategory] = useState<string>(
    categories[0] ?? ""
  );

  const filteredItems = useMemo(
    () => data.items.filter((item) => item.category === activeCategory),
    [data.items, activeCategory]
  );

  const currentSlide = data.slides[slideIndex % data.slides.length];
  const isLightHero =
    template.slug === "sweet-studio" ||
    template.slug === "balance" ||
    template.slug === "bloom";

  const themeVars = {
    "--tpl-bg": template.colors.bg,
    "--tpl-surface": template.colors.surface,
    "--tpl-surface-alt": template.colors.surfaceAlt,
    "--tpl-text": template.colors.text,
    "--tpl-muted": template.colors.muted,
    "--tpl-accent": template.colors.accent,
    "--tpl-accent-text": template.colors.accentText,
    "--tpl-border": template.colors.border,
    "--tpl-hero-bg": template.colors.heroBg,
    "--tpl-hero-text": template.colors.heroText,
    "--tpl-heading-font": template.typography.headingFont,
    "--tpl-body-font": template.typography.bodyFont,
    "--tpl-heading-transform": template.typography.headingTransform ?? "none",
    "--tpl-heading-weight": String(template.typography.headingWeight),
    "--tpl-letter-spacing": template.typography.letterSpacing,
    "--tpl-radius": template.radius,
  } as CSSProperties;

  const headingClass =
    "leading-[1.12] [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)] [letter-spacing:var(--tpl-letter-spacing)] [text-transform:var(--tpl-heading-transform)]";

  const btnPrimaryClass =
    "inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-[var(--tpl-radius)] border border-[var(--tpl-accent)] bg-[var(--tpl-accent)] px-[1.45rem] py-[0.72rem] text-[0.875rem] font-semibold text-[var(--tpl-accent-text)] transition hover:-translate-y-px hover:opacity-90";

  const btnOutlineClass =
    "inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-transparent px-[1.3rem] py-[0.65rem] text-[0.875rem] font-semibold text-[var(--tpl-text)] transition-colors hover:border-[var(--tpl-accent)]";

  function renderNavbar() {
    if (template.layout.navbar === "nav_1") {
      return (
        <header className="sticky top-0 z-20 border-b border-[var(--tpl-border)] bg-[var(--tpl-bg)]">
          <div className="mx-auto flex h-[74px] w-full max-w-[1120px] items-center justify-between gap-4 px-8 lg:grid lg:grid-cols-[1fr_auto_1fr]">
            <a
              href="#"
              className={`inline-flex items-center gap-2 text-[1.25rem] text-[var(--tpl-text)] ${headingClass}`}
            >
              <span
                className="inline-block h-[9px] w-[9px] rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)]"
                aria-hidden="true"
              />
              {data.businessName}
            </a>
            <nav
              className="hidden items-center gap-7 lg:flex"
              aria-label="Site navigation"
            >
              {data.navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-[0.9rem] text-[var(--tpl-muted)] transition-colors hover:text-[var(--tpl-text)]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="flex justify-end">
              <a href="#contact" className={btnPrimaryClass}>
                {data.ctaLabel}
              </a>
            </div>
          </div>
        </header>
      );
    }

    if (template.layout.navbar === "nav_2") {
      return (
        <header className="sticky top-0 z-20 border-b border-[var(--tpl-border)] bg-[var(--tpl-bg)]">
          <div className="mx-auto flex w-full max-w-[1120px] flex-col items-center gap-3 px-8 pb-[0.95rem] pt-[1.15rem]">
            <a
              href="#"
              className={`inline-flex items-center gap-2 text-[1.5rem] text-[var(--tpl-text)] ${headingClass}`}
            >
              {data.businessName}
            </a>
            <nav
              className="flex flex-wrap items-center justify-center gap-8"
              aria-label="Site navigation"
            >
              <div className="hidden items-center gap-7 lg:flex">
                {data.navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="text-[0.9rem] text-[var(--tpl-muted)] transition-colors hover:text-[var(--tpl-text)]"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
              <a
                href="#contact"
                className="border-b-[1.5px] border-[var(--tpl-accent)] pb-px text-[0.85rem] font-semibold text-[var(--tpl-accent)]"
              >
                {data.ctaLabel}
              </a>
            </nav>
          </div>
        </header>
      );
    }

    return (
      <header className="sticky top-0 z-20 border-b border-[var(--tpl-border)] bg-[var(--tpl-bg)]">
        <div className="mx-auto flex h-[70px] w-full max-w-[1120px] items-center justify-between gap-6 px-8">
          <a
            href="#"
            className={`inline-flex items-center gap-2 text-[1.25rem] text-[var(--tpl-text)] ${headingClass}`}
          >
            {data.businessName}
          </a>
          <div className="flex items-center gap-8">
            <nav
              className="hidden items-center gap-7 lg:flex"
              aria-label="Site navigation"
            >
              {data.navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-[0.9rem] text-[var(--tpl-muted)] transition-colors hover:text-[var(--tpl-text)]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <a href="#contact" className={btnOutlineClass}>
              {data.ctaLabel}
            </a>
          </div>
        </div>
      </header>
    );
  }

  function renderHero() {
    if (template.layout.hero === "split") {
      return (
        <section className="pb-20 pt-[4.5rem]">
          <div className="mx-auto grid w-full max-w-[1120px] grid-cols-1 items-center gap-14 px-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <span className="mb-4 inline-block text-[0.72rem] font-bold uppercase tracking-[0.1em] text-[var(--tpl-accent)]">
                {currentSlide.eyebrow}
              </span>
              <h1
                className={`mb-5 text-[clamp(2.25rem,4.4vw,3.6rem)] text-[var(--tpl-text)] ${headingClass}`}
              >
                {currentSlide.title}
              </h1>
              <p className="mb-8 max-w-[480px] text-[1.02rem] text-[var(--tpl-muted)]">
                {data.tagline}
              </p>
              <div className="flex flex-wrap items-center gap-[0.9rem]">
                <a href="#catalog" className={btnPrimaryClass}>
                  {currentSlide.ctaLabel}
                </a>
                <a href="#contact" className={btnOutlineClass}>
                  {data.ctaLabel}
                </a>
              </div>
            </div>

            <div className="relative flex min-h-[360px] flex-col justify-between overflow-hidden rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-hero-bg)] p-10 text-[var(--tpl-hero-text)]">
              <span className="text-[0.72rem] uppercase tracking-[0.08em] opacity-85">
                {data.subdomain}
              </span>
              <h2 className={`my-6 max-w-[280px] text-[1.9rem] ${headingClass}`}>
                {data.businessName}
              </h2>
              <div
                className={`grid grid-cols-3 gap-4 border-t pt-5 ${
                  isLightHero ? "border-black/15" : "border-white/20"
                }`}
              >
                {data.highlights.map((item) => (
                  <div key={item.label}>
                    <span className="block text-[1.15rem] font-bold">
                      {item.value}
                    </span>
                    <span className="text-[0.72rem] opacity-80">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      );
    }

    if (template.layout.hero === "slider") {
      return (
        <section className="pb-14 pt-8">
          <div className="mx-auto w-full max-w-[1120px] px-8">
            <div
              className="relative flex min-h-[440px] items-center overflow-hidden rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] text-white transition-all duration-300"
              style={{ background: currentSlide.gradient }}
            >
              <div className="relative z-10 max-w-[660px] px-7 pb-[4.75rem] pt-12 lg:px-[4.25rem] lg:py-16">
                <span className="mb-5 inline-block rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)] px-3 py-[0.28rem] text-[0.74rem] font-bold uppercase tracking-[0.1em] text-[var(--tpl-accent-text)]">
                  {currentSlide.eyebrow}
                </span>
                <h1
                  className={`mb-4 text-[clamp(2.1rem,4.2vw,3.35rem)] text-white ${headingClass}`}
                >
                  {currentSlide.title}
                </h1>
                <p className="mb-8 max-w-[520px] text-[1.02rem] text-white/90">
                  {currentSlide.subtitle}
                </p>
                <a href="#catalog" className={btnPrimaryClass}>
                  {currentSlide.ctaLabel}
                </a>
              </div>

              <div
                className="absolute bottom-7 left-7 z-10 flex gap-2 lg:left-[4.25rem]"
                role="tablist"
                aria-label="Slides"
              >
                {data.slides.map((slide, idx) => (
                  <button
                    key={slide.title}
                    type="button"
                    aria-label={`Show slide ${idx + 1}`}
                    aria-selected={idx === slideIndex}
                    onClick={() => setSlideIndex(idx)}
                    className={`h-2.5 cursor-pointer rounded-full border-0 p-0 transition-all ${
                      idx === slideIndex
                        ? "w-7 bg-[var(--tpl-accent)]"
                        : "w-2.5 bg-white/40"
                    }`}
                  />
                ))}
              </div>

              <div className="absolute bottom-6 right-7 z-10 flex items-center gap-[0.65rem]">
                <button
                  type="button"
                  aria-label="Previous slide"
                  onClick={() =>
                    setSlideIndex(
                      (prev) =>
                        (prev - 1 + data.slides.length) % data.slides.length
                    )
                  }
                  className="inline-flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/40 text-base text-white transition-colors hover:bg-black/60"
                >
                  ←
                </button>
                <button
                  type="button"
                  aria-label="Next slide"
                  onClick={() =>
                    setSlideIndex((prev) => (prev + 1) % data.slides.length)
                  }
                  className="inline-flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/40 text-base text-white transition-colors hover:bg-black/60"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </section>
      );
    }

    return (
      <section className="relative border-b border-[var(--tpl-border)] bg-[var(--tpl-hero-bg)] pb-[6.5rem] pt-[6.25rem] text-center text-[var(--tpl-hero-text)]">
        <div className="mx-auto max-w-[760px] px-6">
          <span className="mb-4 inline-block text-[0.72rem] font-bold uppercase tracking-[0.1em] text-[var(--tpl-accent)]">
            {currentSlide.eyebrow}
          </span>
          <h1
            className={`mb-[1.35rem] text-[clamp(2.45rem,5.2vw,4.2rem)] text-[var(--tpl-hero-text)] ${headingClass}`}
          >
            {currentSlide.title}
          </h1>
          <p className="mx-auto mb-9 max-w-[560px] text-[1.08rem] opacity-85">
            {data.tagline}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="#catalog" className={btnPrimaryClass}>
              {currentSlide.ctaLabel}
            </a>
            <a
              href="#contact"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-[var(--tpl-radius)] border border-white/30 bg-transparent px-[1.3rem] py-[0.65rem] text-[0.875rem] font-semibold text-[var(--tpl-hero-text)] transition-colors hover:border-white/60"
            >
              {data.ctaLabel}
            </a>
          </div>
          <div className="mt-14 grid grid-cols-1 gap-4 border-t border-white/15 pt-8 sm:grid-cols-3 sm:gap-6">
            {data.highlights.map((item) => (
              <div key={item.label}>
                <span className="block text-[1.15rem] font-bold">
                  {item.value}
                </span>
                <span className="text-[0.72rem] opacity-80">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  function renderCatalog() {
    return (
      <section id="catalog" className="py-[4.75rem]">
        <div className="mx-auto w-full max-w-[1120px] px-8">
          <div className="mb-10">
            <h2
              className={`mb-2 text-[clamp(1.7rem,3vw,2.35rem)] text-[var(--tpl-text)] ${headingClass}`}
            >
              {data.catalogHeading}
            </h2>
            <p className="max-w-[560px] text-[0.96rem] text-[var(--tpl-muted)]">
              {data.catalogSubheading}
            </p>
          </div>

          {template.layout.catalog === "grid" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {data.items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col gap-[0.65rem] rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] p-[1.55rem] transition hover:-translate-y-0.5 hover:border-[var(--tpl-accent)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[var(--tpl-muted)]">
                      {item.category}
                    </span>
                    {item.badge && (
                      <span className="rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)] px-[0.55rem] py-[0.18rem] text-[0.68rem] font-bold text-[var(--tpl-accent-text)]">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="text-[1.12rem] text-[var(--tpl-text)] [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)]">
                    {item.name}
                  </h3>
                  <p className="flex-1 text-[0.88rem] text-[var(--tpl-muted)]">
                    {item.description}
                  </p>
                  <p className="mt-[0.35rem] text-[1.05rem] font-bold text-[var(--tpl-accent)]">
                    {item.price}
                  </p>
                </article>
              ))}
            </div>
          )}

          {template.layout.catalog === "tabs" && (
            <div>
              <div
                className="mb-8 flex flex-wrap items-center gap-[0.65rem]"
                role="tablist"
              >
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={cat === activeCategory}
                    onClick={() => setActiveCategory(cat)}
                    className={`cursor-pointer rounded-[var(--tpl-radius)] border px-[1.15rem] py-[0.55rem] text-[0.86rem] font-semibold transition-all ${
                      cat === activeCategory
                        ? "border-[var(--tpl-accent)] bg-[var(--tpl-accent)] text-[var(--tpl-accent-text)]"
                        : "border-[var(--tpl-border)] bg-[var(--tpl-surface)] text-[var(--tpl-text)]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-[1.35rem] lg:grid-cols-2">
                {filteredItems.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col gap-[0.65rem] rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] p-[1.55rem] transition hover:-translate-y-0.5 hover:border-[var(--tpl-accent)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[var(--tpl-muted)]">
                        {item.category}
                      </span>
                      {item.badge && (
                        <span className="rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)] px-[0.55rem] py-[0.18rem] text-[0.68rem] font-bold text-[var(--tpl-accent-text)]">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="text-[1.12rem] text-[var(--tpl-text)] [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)]">
                      {item.name}
                    </h3>
                    <p className="flex-1 text-[0.88rem] text-[var(--tpl-muted)]">
                      {item.description}
                    </p>
                    <p className="mt-[0.35rem] text-[1.05rem] font-bold text-[var(--tpl-accent)]">
                      {item.price}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {template.layout.catalog === "list" && (
            <div className="border-t border-[var(--tpl-border)]">
              {data.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-8 border-b border-[var(--tpl-border)] py-[1.4rem]"
                >
                  <div className="max-w-[680px]">
                    <div className="mb-[0.3rem] flex flex-wrap items-center gap-[0.65rem]">
                      <h3 className="text-[1.12rem] text-[var(--tpl-text)] [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)]">
                        {item.name}
                      </h3>
                      <span className="text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[var(--tpl-muted)]">
                        {item.category}
                      </span>
                      {item.badge && (
                        <span className="rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)] px-[0.55rem] py-[0.18rem] text-[0.68rem] font-bold text-[var(--tpl-accent-text)]">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[0.88rem] text-[var(--tpl-muted)]">
                      {item.description}
                    </p>
                  </div>
                  <span className="whitespace-nowrap text-[1.12rem] font-bold text-[var(--tpl-accent)] [font-family:var(--tpl-heading-font)]">
                    {item.price}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <div
      style={themeVars}
      className="min-h-screen bg-[var(--tpl-bg)] leading-[1.6] text-[var(--tpl-text)] [font-family:var(--tpl-body-font)]"
    >
      {renderNavbar()}

      <main>
        {renderHero()}

        {renderCatalog()}

        <section
          id="about"
          className="border-y border-[var(--tpl-border)] bg-[var(--tpl-surface-alt)] py-[4.75rem]"
        >
          <div className="mx-auto grid w-full max-w-[1120px] grid-cols-1 items-center gap-12 px-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <span className="mb-4 inline-block text-[0.72rem] font-bold uppercase tracking-[0.1em] text-[var(--tpl-accent)]">
                {data.category}
              </span>
              <h2
                className={`mb-2 text-[clamp(1.7rem,3vw,2.35rem)] text-[var(--tpl-text)] ${headingClass}`}
              >
                {data.aboutHeading}
              </h2>
              <p className="mt-3 max-w-[580px] text-base text-[var(--tpl-muted)]">
                {data.aboutText}
              </p>
            </div>
            <div className="grid grid-cols-1 gap-[0.85rem]">
              {data.highlights.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] px-[1.35rem] py-[1.15rem]"
                >
                  <span className="text-[0.86rem] text-[var(--tpl-muted)]">
                    {item.label}
                  </span>
                  <span className="text-[1.2rem] font-bold text-[var(--tpl-text)] [font-family:var(--tpl-heading-font)]">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="py-[4.75rem]">
          <div className="mx-auto w-full max-w-[1120px] px-8">
            <div className="mb-10">
              <h2
                className={`mb-2 text-[clamp(1.7rem,3vw,2.35rem)] text-[var(--tpl-text)] ${headingClass}`}
              >
                Visit or reach out
              </h2>
              <p className="max-w-[560px] text-[0.96rem] text-[var(--tpl-muted)]">
                Direct calls and WhatsApp messages are answered during business
                hours.
              </p>
            </div>

            <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] p-[1.35rem]">
                <span className="mb-[0.45rem] block text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[var(--tpl-accent)]">
                  Address
                </span>
                <p className="text-[0.94rem] text-[var(--tpl-text)]">
                  {data.contact.address}
                </p>
              </div>
              <div className="rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] p-[1.35rem]">
                <span className="mb-[0.45rem] block text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[var(--tpl-accent)]">
                  Phone
                </span>
                <p className="text-[0.94rem] text-[var(--tpl-text)]">
                  {data.contact.phone}
                </p>
              </div>
              <div className="rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] p-[1.35rem]">
                <span className="mb-[0.45rem] block text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[var(--tpl-accent)]">
                  Hours
                </span>
                <p className="text-[0.94rem] text-[var(--tpl-text)]">
                  {data.contact.hours}
                </p>
              </div>
            </div>

            <a
              href={data.contact.whatsapp}
              target="_blank"
              rel="noreferrer"
              className={btnPrimaryClass}
            >
              {data.ctaLabel}
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--tpl-border)] bg-[var(--tpl-bg)] py-[1.85rem]">
        <div className="mx-auto flex w-full max-w-[1120px] flex-wrap items-center justify-between gap-4 px-8 text-[0.84rem] text-[var(--tpl-muted)]">
          <span>© 2026 {data.businessName}</span>
          <span>
            Template: {template.name} ({template.layout.navbar} ·{" "}
            {template.layout.hero} · {template.layout.catalog})
          </span>
        </div>
      </footer>
    </div>
  );
}

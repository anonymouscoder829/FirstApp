"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import type { BlockProps } from "../props";
import { blockClasses } from "../styles";

export default function HeroSlider({ data }: BlockProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const currentSlide = data.slides[slideIndex % data.slides.length];

  return (
    <section className="pb-14 pt-8">
      <div className={blockClasses.container}>
        <div
          className="relative flex min-h-[440px] items-center overflow-hidden rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] text-white transition-all duration-300"
          style={{ background: currentSlide.gradient }}
        >
          <div className="relative z-10 max-w-[660px] px-7 pb-[4.75rem] pt-12 lg:px-[4.25rem] lg:py-16">
            <span className="mb-5 inline-block rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)] px-3 py-[0.28rem] text-[0.74rem] font-bold uppercase tracking-[0.1em] text-[var(--tpl-accent-text)]">
              {currentSlide.eyebrow}
            </span>
            <h1
              className={`mb-4 text-[clamp(2.1rem,4.2vw,3.35rem)] text-white ${blockClasses.heading}`}
            >
              {currentSlide.title}
            </h1>
            <p className="mb-8 max-w-[520px] text-[1.02rem] text-white/90">
              {currentSlide.subtitle}
            </p>
            <a href="#catalog" className={blockClasses.btnPrimary}>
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
                className={cn(
                  "h-2.5 cursor-pointer rounded-full border-0 p-0 transition-all",
                  idx === slideIndex
                    ? "w-7 bg-[var(--tpl-accent)]"
                    : "w-2.5 bg-white/40"
                )}
              />
            ))}
          </div>

          <div className="absolute bottom-6 right-7 z-10 flex items-center gap-[0.65rem]">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() =>
                setSlideIndex(
                  (prev) => (prev - 1 + data.slides.length) % data.slides.length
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

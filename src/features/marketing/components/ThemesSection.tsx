"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { categoryLabels, categoryOrder } from "@/templates";
import { cn } from "@/lib/cn";
import type { BusinessCategory } from "@/types/template";
import {
  getShowcaseItemsByBusinessType,
  themeShowcaseItems,
} from "../data/theme-showcase";
import { useDemoSelection } from "./DemoSelectionContext";
import { ThemeCardPreview } from "./ThemeCardPreview";

type FilterValue = "all" | BusinessCategory;

const AUTO_ADVANCE_MS = 4500;

export function ThemesSection() {
  const ctx = useDemoSelection();
  const openPreviewModal = ctx?.openPreviewModal;
  const isModalOpen = Boolean(ctx?.modalTheme);

  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const scrollRafRef = useRef<number | null>(null);

  const items = useMemo(
    () => getShowcaseItemsByBusinessType(activeFilter),
    [activeFilter]
  );

  const filterTabs = useMemo(
    () => [
      { value: "all" as const, label: "All", count: themeShowcaseItems.length },
      ...categoryOrder.map((category) => ({
        value: category as FilterValue,
        label: categoryLabels[category],
        count: getShowcaseItemsByBusinessType(category).length,
      })),
    ],
    []
  );

  // Respect user's reduced-motion preference.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const handler = (event: MediaQueryListEvent) =>
      setPrefersReducedMotion(event.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Only auto-advance while the section is visible on screen.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scrollToIndex = useCallback(
    (index: number) => {
      const track = trackRef.current;
      const card = cardRefs.current[index];
      if (!track || !card) return;
      const targetLeft = card.offsetLeft - track.offsetLeft;
      track.scrollTo({
        left: targetLeft,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
      setActiveIndex(index);
    },
    [prefersReducedMotion]
  );

  const handleStep = useCallback(
    (delta: number) => {
      if (items.length <= 1) return;
      const next = (activeIndex + delta + items.length) % items.length;
      scrollToIndex(next);
    },
    [activeIndex, items.length, scrollToIndex]
  );

  // Reset scroll position when switching Business Type filter.
  useEffect(() => {
    setActiveIndex(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: "auto" });
    }
  }, [activeFilter]);

  // Gentle auto-advance across the horizontal slideshow when idle.
  useEffect(() => {
    if (
      items.length <= 1 ||
      isPaused ||
      isModalOpen ||
      !isInView ||
      prefersReducedMotion
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const track = trackRef.current;
      if (!track) return;
      const atEnd =
        track.scrollLeft + track.clientWidth >= track.scrollWidth - 16;
      const nextIndex = atEnd ? 0 : (activeIndex + 1) % items.length;
      scrollToIndex(nextIndex);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(timer);
  }, [
    activeIndex,
    isInView,
    isModalOpen,
    isPaused,
    items.length,
    prefersReducedMotion,
    scrollToIndex,
  ]);

  // Passive, rAF-throttled scroll listener to keep active dot in sync on swipe.
  const handleTrackScroll = useCallback(() => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const track = trackRef.current;
      if (!track) return;
      const currentLeft = track.scrollLeft + track.offsetLeft;
      let closestIdx = 0;
      let minDist = Number.POSITIVE_INFINITY;
      cardRefs.current.forEach((card, idx) => {
        if (!card) return;
        const dist = Math.abs(card.offsetLeft - currentLeft);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });
      setActiveIndex(closestIdx);
    });
  }, []);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="themes"
      className="bg-[#f4f5f7] py-14 sm:py-[4.75rem]"
    >
      <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
        {/* Heading row */}
        <div className="mb-7 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-2 text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[#b78d37]">
              Live Theme Showcase
            </p>
            <h2 className="mb-[0.45rem] text-[2.05rem] font-bold leading-[1.2] tracking-[-0.025em] text-[#111319]">
              Themes with a live demo
            </h2>
            <p className="max-w-[560px] text-[0.9rem] text-[#5d6470]">
              Click any theme to preview the real website on desktop or mobile,
              then book the look that fits your business.
            </p>
          </div>

          <Link
            href="/preview"
            className="inline-flex w-fit items-center gap-1.5 text-[0.82rem] font-semibold text-[#111319] transition-colors hover:text-[#b78d37]"
          >
            Browse full gallery
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </Link>
        </div>

        {/* Filter pills + carousel controls */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter themes by Business Type"
          >
            {filterTabs.map((tab) => {
              const selected = activeFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveFilter(tab.value)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-[0.8rem] font-semibold transition-colors",
                    selected
                      ? "border-[#0f1218] bg-[#0f1218] text-white"
                      : "border-[#d8dce4] bg-white text-[#4a5160] hover:border-[#b5bcc9] hover:text-[#111319]"
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-[0.05rem] text-[0.68rem] tabular-nums",
                      selected
                        ? "bg-white/15 text-white"
                        : "bg-[#f0f2f5] text-[#5d6470]"
                    )}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {items.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Previous themes"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#d4d8e0] bg-white text-[#111319] transition-colors hover:border-[#0f1218] hover:bg-[#0f1218] hover:text-white"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Next themes"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#d4d8e0] bg-white text-[#111319] transition-colors hover:border-[#0f1218] hover:bg-[#0f1218] hover:text-white"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* Horizontal slideshow track */}
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocusCapture={() => setIsPaused(true)}
          onBlurCapture={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-3 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item, idx) => (
            <button
              key={item.key}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => openPreviewModal?.(item, items)}
              className="group flex w-[84%] shrink-0 cursor-pointer snap-start flex-col rounded-xl border border-[#e2e5ec] bg-white p-3.5 text-left transition-all duration-200 hover:-translate-y-1 hover:border-[#c8ced9] hover:shadow-[0_14px_30px_rgba(15,18,24,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e5b84b] sm:w-[47%] lg:w-[31.8%]"
            >
              <ThemeCardPreview item={item} />

              <div className="flex flex-1 flex-col px-1 pb-1 pt-4">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded bg-[#f2f4f7] px-2 py-[0.18rem] text-[0.66rem] font-bold uppercase tracking-[0.06em] text-[#4a5160]">
                    {item.businessTypeLabel}
                  </span>
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    {[
                      item.template.colors.bg,
                      item.template.colors.heroBg,
                      item.template.colors.accent,
                    ].map((color, swatchIdx) => (
                      <span
                        key={`${item.key}-swatch-${swatchIdx}`}
                        className="h-3 w-3 rounded-full border border-black/15"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </span>
                </div>

                <h3 className="mb-1 text-[1.06rem] font-bold text-[#111319]">
                  {item.template.name}
                </h3>
                <p className="mb-4 flex-1 text-[0.82rem] leading-[1.5] text-[#5d6470]">
                  {item.summary}
                </p>

                <div className="flex items-center justify-between border-t border-[#f0f2f5] pt-3">
                  <span className="inline-flex items-center gap-1.5 text-[0.8rem] font-semibold text-[#0f1218] transition-colors group-hover:text-[#b78d37]">
                    Preview theme
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="transition-transform group-hover:translate-x-0.5"
                    >
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </span>
                  <span className="text-[0.7rem] text-[#7a818f]">
                    Interactive demo
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Slideshow indicator dots */}
        {items.length > 1 && (
          <div className="mt-4 flex items-center justify-between gap-4">
            <div
              className="flex items-center gap-1.5"
              role="group"
              aria-label="Choose theme slide"
            >
              {items.map((item, idx) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => scrollToIndex(idx)}
                  aria-label={`Go to ${item.template.name}`}
                  aria-current={idx === activeIndex ? "true" : undefined}
                  className={cn(
                    "h-2 cursor-pointer rounded-full border-0 p-0 transition-all",
                    idx === activeIndex
                      ? "w-6 bg-[#0f1218]"
                      : "w-2 bg-[#c8ced9] hover:bg-[#9aa3b2]"
                  )}
                />
              ))}
            </div>
            <p className="hidden text-[0.74rem] text-[#6d7482] sm:block">
              {isPaused || isModalOpen || prefersReducedMotion
                ? "Auto-slide paused"
                : "Hover to pause · Click any card to inspect live"}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

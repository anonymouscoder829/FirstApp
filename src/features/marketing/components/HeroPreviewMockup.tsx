"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import type { BusinessCategory } from "@/types/template";
import { findThemeShowcaseItem } from "../data/theme-showcase";
import { useDemoSelection } from "./DemoSelectionContext";

interface HeroPreviewPreset {
  category: BusinessCategory;
  label: string;
  themeKey: string;
  subdomain: string;
  brand: string;
  navText: string;
  heroTitle: string;
  heroSubtitle: string;
  items: [string, string, string];
  colors: {
    canvas: string;
    brand: string;
    bannerBg: string;
    bannerText: string;
    cardBg: string;
    cardText: string;
  };
}

const HERO_PRESETS: HeroPreviewPreset[] = [
  {
    category: "bakery",
    label: "Bakery",
    themeKey: "bakery/warm-oven",
    subdomain: "hk.elite.com",
    brand: "HK Bakery",
    navText: "Menu · Cakes · Contact",
    heroTitle: "Today's specials",
    heroSubtitle: "Fresh from the oven. Order on WhatsApp.",
    items: ["Plum cake", "Butter buns", "Custom cakes"],
    colors: {
      canvas: "#fbf5ec",
      brand: "#7c3f1d",
      bannerBg: "#4a2c1d",
      bannerText: "#fbf5ec",
      cardBg: "#f1e4d0",
      cardText: "#3b2314",
    },
  },
  {
    category: "gym",
    label: "Gym",
    themeKey: "gym/pulse",
    subdomain: "ironfit.elite.com",
    brand: "IronFit Gym",
    navText: "Plans · Schedule · Trial",
    heroTitle: "Book a free trial",
    heroSubtitle: "Strength classes & personal coaching.",
    items: ["Strength", "HIIT", "Coaching"],
    colors: {
      canvas: "#0e1217",
      brand: "#c4f82a",
      bannerBg: "#c4f82a",
      bannerText: "#0e1217",
      cardBg: "#1f2733",
      cardText: "#f2f5f7",
    },
  },
  {
    category: "salon",
    label: "Salon",
    themeKey: "salon/bloom",
    subdomain: "lumi.elite.com",
    brand: "Lumi Salon",
    navText: "Services · Offers · Book",
    heroTitle: "Book your visit",
    heroSubtitle: "Hair, skin & bridal rituals tailored to you.",
    items: ["Haircut", "Color", "Facial"],
    colors: {
      canvas: "#fdf4f6",
      brand: "#9a3b61",
      bannerBg: "#9a3b61",
      bannerText: "#ffffff",
      cardBg: "#f8e2e8",
      cardText: "#351b26",
    },
  },
];

export function HeroPreviewMockup() {
  const ctx = useDemoSelection();
  const [activeCategory, setActiveCategory] =
    useState<BusinessCategory>("bakery");

  const activePreset =
    HERO_PRESETS.find((preset) => preset.category === activeCategory) ??
    HERO_PRESETS[0];

  function handleOpenDemo() {
    const matched = findThemeShowcaseItem(activePreset.themeKey);
    if (matched && ctx?.openPreviewModal) {
      ctx.openPreviewModal(matched);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Quiet underline Business Type selector */}
      <div className="flex items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-4"
          role="tablist"
          aria-label="Preview a Business Type"
        >
          {HERO_PRESETS.map((preset) => {
            const selected = preset.category === activeCategory;
            return (
              <button
                key={preset.category}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveCategory(preset.category)}
                className={cn(
                  "cursor-pointer border-b-2 pb-1 text-[13px] font-medium transition-colors",
                  selected
                    ? "border-[#111827] text-[#111827]"
                    : "border-transparent text-[#6b7280] hover:text-[#111827]"
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <span className="hidden text-[12px] text-[#6b7280] sm:inline">
          Click to preview live
        </span>
      </div>

      {/* Crisp hairline browser mockup */}
      <button
        type="button"
        onClick={handleOpenDemo}
        className="group relative block w-full cursor-pointer overflow-hidden rounded-xl border border-[#dfe3ea] bg-white text-left shadow-[0_18px_50px_-20px_rgba(17,24,39,0.16)] transition-shadow duration-200 hover:shadow-[0_24px_60px_-20px_rgba(17,24,39,0.22)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111827]"
        aria-label={`Open ${activePreset.brand} live interactive demo`}
      >
        {/* Minimal browser chrome */}
        <div className="flex items-center gap-2.5 border-b border-[#e5e7eb] bg-[#f8f9fb] px-3.5 py-2.5">
          <span className="inline-flex items-center gap-1.5" aria-hidden="true">
            <span className="block h-2 w-2 rounded-full bg-[#d4d8e0]" />
            <span className="block h-2 w-2 rounded-full bg-[#d4d8e0]" />
            <span className="block h-2 w-2 rounded-full bg-[#d4d8e0]" />
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#e5e7eb] bg-white px-2.5 py-[2px] font-mono text-[11px] text-[#4b5563]">
            {activePreset.subdomain}
          </span>
          <span className="ml-auto text-[11px] font-medium text-[#525866] transition-colors group-hover:text-[#111827]">
            Live demo ↗
          </span>
        </div>

        {/* Dynamic themed site preview */}
        <div
          className="px-5 pb-6 pt-5 transition-colors duration-200"
          style={{ backgroundColor: activePreset.colors.canvas }}
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <span
              className="text-[13px] font-semibold tracking-[-0.01em]"
              style={{ color: activePreset.colors.brand }}
            >
              {activePreset.brand}
            </span>
            <span
              className="text-[11px] font-medium opacity-75"
              style={{ color: activePreset.colors.cardText }}
            >
              {activePreset.navText}
            </span>
          </div>

          <div
            className="mb-3.5 rounded-lg px-5 py-8 transition-colors duration-200"
            style={{
              backgroundColor: activePreset.colors.bannerBg,
              color: activePreset.colors.bannerText,
            }}
          >
            <h3 className="mb-1.5 text-[21px] font-semibold leading-tight tracking-[-0.02em]">
              {activePreset.heroTitle}
            </h3>
            <p className="text-[12.5px] opacity-90">
              {activePreset.heroSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {activePreset.items.map((item) => (
              <div
                key={item}
                className="rounded-md px-2.5 py-3.5 text-center text-[11.5px] font-medium transition-colors duration-200"
                style={{
                  backgroundColor: activePreset.colors.cardBg,
                  color: activePreset.colors.cardText,
                }}
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </button>
    </div>
  );
}

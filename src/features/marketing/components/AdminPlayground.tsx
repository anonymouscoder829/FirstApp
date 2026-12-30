"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

type PlaygroundKey = "bakery" | "gym" | "market" | "cafe";
type SectionKey = "highlights" | "gallery" | "reviews";

interface PlaygroundPreset {
  key: PlaygroundKey;
  label: string;
  brand: string;
  domain: string;
  accent: string;
  accentText: string;
  heroBg: string;
  heroText: string;
  surfaceBg: string;
  pageBg: string;
  border: string;
  text: string;
  muted: string;
  cta: string;
  announcement: string;
  highlightLabel: string;
  highlightTitle: string;
  highlightPrice: string;
  galleryTiles: [string, string, string];
  galleryLabel: string;
  reviewQuote: string;
  reviewAuthor: string;
}

const PRESETS: PlaygroundPreset[] = [
  {
    key: "bakery",
    label: "Bakery",
    brand: "HK Bakery",
    domain: "hk.elite.com",
    accent: "#7c3f1d",
    accentText: "#fffaf2",
    heroBg: "#4a2c1d",
    heroText: "#fbf5ec",
    surfaceBg: "#fffaf2",
    pageBg: "#fbf5ec",
    border: "#e3d1b8",
    text: "#3b2314",
    muted: "#755742",
    cta: "Order Cake",
    announcement: "Weekend custom cake orders close Saturday at 4 PM",
    highlightLabel: "Today's special",
    highlightTitle: "Warm Cardamom Butter Buns",
    highlightPrice: "₹160 / pack of 4",
    galleryTiles: ["#e8d5b7", "#f4dce4", "#dec3a5"],
    galleryLabel: "Fresh bakes",
    reviewQuote: "Best eggless truffle cake in our area!",
    reviewAuthor: "Priya N.",
  },
  {
    key: "gym",
    label: "Gym",
    brand: "IronFit Gym",
    domain: "ironfit.elite.com",
    accent: "#2563eb",
    accentText: "#ffffff",
    heroBg: "#0f172a",
    heroText: "#f8fafc",
    surfaceBg: "#ffffff",
    pageBg: "#f5f7fb",
    border: "#dbe4f0",
    text: "#0f172a",
    muted: "#475569",
    cta: "Book Free Trial",
    announcement: "New 6 AM strength batch starts Monday — 5 spots left",
    highlightLabel: "Weekly offer",
    highlightTitle: "3-Month Transformation Pass",
    highlightPrice: "₹4,999",
    galleryTiles: ["#cbd5e1", "#93c5fd", "#dbeafe"],
    galleryLabel: "Training floor",
    reviewQuote: "Super encouraging coaches and spotless floor.",
    reviewAuthor: "Arjun K.",
  },
  {
    key: "market",
    label: "Fresh Market",
    brand: "GreenLeaf Market",
    domain: "greenleaf.elite.com",
    accent: "#1f7a3d",
    accentText: "#ffffff",
    heroBg: "#144324",
    heroText: "#f6faf6",
    surfaceBg: "#ffffff",
    pageBg: "#f6faf6",
    border: "#cfe3d4",
    text: "#152b1b",
    muted: "#4d6b55",
    cta: "Order on WhatsApp",
    announcement: "Fresh morning farm stock updated today at 6:30 AM",
    highlightLabel: "Today's rate",
    highlightTitle: "Ratnagiri Alphonso Mangoes",
    highlightPrice: "₹680 / 6 pcs",
    galleryTiles: ["#bbf7d0", "#fed7aa", "#d9f99d"],
    galleryLabel: "Morning harvest",
    reviewQuote: "Checking rates before messaging saves so much time.",
    reviewAuthor: "Suresh B.",
  },
  {
    key: "cafe",
    label: "Café",
    brand: "Roastroom Café",
    domain: "roastroom.elite.com",
    accent: "#b55233",
    accentText: "#ffffff",
    heroBg: "#3d2318",
    heroText: "#fbf6f0",
    surfaceBg: "#ffffff",
    pageBg: "#fbf6f0",
    border: "#e6d4c3",
    text: "#33221a",
    muted: "#765c4e",
    cta: "Reserve Table",
    announcement: "Single-origin pour-over flight pouring all weekend",
    highlightLabel: "Today's brew",
    highlightTitle: "Iced Orange Espresso Tonic",
    highlightPrice: "₹260",
    galleryTiles: ["#e6d8c8", "#d8c3ae", "#cbb59e"],
    galleryLabel: "Coffee bar",
    reviewQuote: "Best flat white and sourdough toast nearby.",
    reviewAuthor: "Rohan D.",
  },
];

const DEFAULT_ORDER: SectionKey[] = ["highlights", "gallery", "reviews"];

export function AdminPlayground() {
  const [presetKey, setPresetKey] = useState<PlaygroundKey>("bakery");
  const [activeControlTab, setActiveControlTab] = useState<"edit" | "layout">("edit");
  const [announcementOn, setAnnouncementOn] = useState(true);
  const [announcementText, setAnnouncementText] = useState(PRESETS[0].announcement);
  const [highlightTitle, setHighlightTitle] = useState(PRESETS[0].highlightTitle);
  const [highlightPrice, setHighlightPrice] = useState(PRESETS[0].highlightPrice);
  const [sectionOrder, setSectionOrder] = useState<SectionKey[]>(DEFAULT_ORDER);
  const [enabledSections, setEnabledSections] = useState<Record<SectionKey, boolean>>({
    highlights: true,
    gallery: true,
    reviews: true,
  });
  const [syncPulse, setSyncPulse] = useState(false);

  const preset = PRESETS.find((p) => p.key === presetKey) ?? PRESETS[0];

  function triggerSync() {
    setSyncPulse(true);
    window.setTimeout(() => setSyncPulse(false), 900);
  }

  function handlePresetChange(next: PlaygroundPreset) {
    setPresetKey(next.key);
    setAnnouncementOn(true);
    setAnnouncementText(next.announcement);
    setHighlightTitle(next.highlightTitle);
    setHighlightPrice(next.highlightPrice);
    setSectionOrder(DEFAULT_ORDER);
    setEnabledSections({ highlights: true, gallery: true, reviews: true });
    triggerSync();
  }

  function toggleSection(key: SectionKey) {
    setEnabledSections((prev) => ({ ...prev, [key]: !prev[key] }));
    triggerSync();
  }

  function moveSection(index: number, delta: -1 | 1) {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= sectionOrder.length) return;
    setSectionOrder((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
    triggerSync();
  }

  const sectionNames: Record<SectionKey, string> = {
    highlights: preset.highlightLabel,
    gallery: preset.galleryLabel,
    reviews: "Customer reviews",
  };

  return (
    <div className="mt-16 overflow-hidden rounded-2xl border border-[#e5e7eb] bg-[#f8f9fb]">
      {/* Top Intro Header */}
      <div className="flex flex-col gap-5 border-b border-[#e5e7eb] bg-white px-6 py-7 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-[540px]">
          <p className="mb-2 text-[12.5px] font-semibold uppercase tracking-[0.06em] text-[#6b7280]">
            Interactive tenant admin preview
          </p>
          <h3 className="text-[clamp(1.45rem,2.6vw,1.9rem)] font-semibold leading-[1.18] tracking-[-0.025em] text-[#111827]">
            Change anything yourself. See it live instantly.
          </h3>
          <p className="mt-2 text-[14.5px] leading-[1.6] text-[#525866]">
            Try it below — type a new special, update the price, flip a section
            switch, or reorder rows. This is how owners manage{" "}
            <span className="font-mono text-[13px] font-medium text-[#111827]">
              yourname.elite.com/admin
            </span>
            .
          </p>
        </div>

        {/* Niche selector pills */}
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Choose business type">
          {PRESETS.map((item) => {
            const active = item.key === presetKey;
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handlePresetChange(item)}
                className={cn(
                  "h-8.5 cursor-pointer rounded-full border px-3.5 text-[12.5px] font-medium transition-colors",
                  active
                    ? "border-[#111827] bg-[#111827] text-white"
                    : "border-[#e5e7eb] bg-white text-[#525866] hover:border-[#cbd5e1] hover:text-[#111827]"
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Split Playground: Admin Controls (Left) <-> Live Site (Right) */}
      <div className="grid grid-cols-1 gap-6 p-5 sm:p-7 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
        {/* LEFT: Mini Admin Console */}
        <div className="overflow-hidden rounded-xl border border-[#e2e5ec] bg-white shadow-[0_8px_24px_-16px_rgba(17,24,39,0.16)]">
          {/* Mini admin topbar */}
          <div className="flex items-center justify-between border-b border-[#eceef2] bg-[#fafbfc] px-4 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded text-[10px] font-bold"
                style={{ backgroundColor: preset.accent, color: preset.accentText }}
              >
                {preset.brand.charAt(0)}
              </span>
              <span className="truncate font-mono text-[11.5px] font-medium text-[#111827]">
                {preset.domain}/admin
              </span>
            </div>
            <span className="text-[11px] font-medium text-[#6b7280]">
              You edit here
            </span>
          </div>

          {/* Sub-tabs */}
          <div className="flex gap-1 border-b border-[#eceef2] px-3 pt-2">
            {(
              [
                { id: "edit", label: "Daily content" },
                { id: "layout", label: "Show & reorder" },
              ] as const
            ).map((tab) => {
              const active = activeControlTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveControlTab(tab.id)}
                  className={cn(
                    "relative cursor-pointer px-3 pb-2.5 pt-1 text-[12.5px] transition-colors",
                    active
                      ? "font-semibold text-[#111827]"
                      : "font-medium text-[#6b7280] hover:text-[#111827]"
                  )}
                >
                  {tab.label}
                  {active && (
                    <span
                      className="absolute inset-x-1 bottom-0 h-[2px] rounded-full"
                      style={{ backgroundColor: preset.accent }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {activeControlTab === "edit" ? (
            <div className="flex flex-col gap-4 p-4">
              <div>
                <label
                  htmlFor="pg-hl-title"
                  className="mb-1 block text-[12px] font-medium text-[#374151]"
                >
                  {preset.highlightLabel} headline
                </label>
                <input
                  id="pg-hl-title"
                  type="text"
                  maxLength={60}
                  value={highlightTitle}
                  onChange={(e) => {
                    setHighlightTitle(e.target.value);
                    triggerSync();
                  }}
                  className="h-9 w-full rounded-md border border-[#d1d5db] bg-white px-3 text-[13px] text-[#111827] outline-none transition-colors focus:border-[#111827]"
                />
              </div>

              <div>
                <label
                  htmlFor="pg-hl-price"
                  className="mb-1 block text-[12px] font-medium text-[#374151]"
                >
                  Price / offer tag
                </label>
                <input
                  id="pg-hl-price"
                  type="text"
                  maxLength={28}
                  value={highlightPrice}
                  onChange={(e) => {
                    setHighlightPrice(e.target.value);
                    triggerSync();
                  }}
                  className="h-9 w-full rounded-md border border-[#d1d5db] bg-white px-3 text-[13px] font-medium tabular-nums text-[#111827] outline-none transition-colors focus:border-[#111827]"
                />
              </div>

              <div className="rounded-lg border border-[#eceef2] bg-[#fafbfc] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-medium text-[#111827]">
                    Top announcement bar
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={announcementOn}
                    aria-label="Toggle announcement bar"
                    onClick={() => {
                      setAnnouncementOn((v) => !v);
                      triggerSync();
                    }}
                    className={cn(
                      "inline-flex h-[20px] w-[36px] shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors",
                      announcementOn ? "justify-end bg-[#111827]" : "justify-start bg-[#d1d5db]"
                    )}
                  >
                    <span className="h-[16px] w-[16px] rounded-full bg-white shadow-xs" />
                  </button>
                </div>
                {announcementOn && (
                  <input
                    type="text"
                    maxLength={80}
                    aria-label="Announcement text"
                    value={announcementText}
                    onChange={(e) => {
                      setAnnouncementText(e.target.value);
                      triggerSync();
                    }}
                    className="mt-2.5 h-8 w-full rounded-md border border-[#d1d5db] bg-white px-2.5 text-[12px] text-[#111827] outline-none focus:border-[#111827]"
                  />
                )}
              </div>

              <p className="text-[11.5px] text-[#6b7280]">
                Tip: switch to <strong className="text-[#111827]">Show &amp; reorder</strong> to turn sections on/off or move them up &amp; down.
              </p>
            </div>
          ) : (
            <div className="p-4">
              <p className="mb-2.5 text-[12px] text-[#6b7280]">
                Reorder or hide sections — customers see the new layout immediately:
              </p>
              <ul className="divide-y divide-[#f1f3f5] rounded-lg border border-[#eceef2]">
                {sectionOrder.map((key, idx) => {
                  const isOn = enabledSections[key];
                  return (
                    <li
                      key={key}
                      className="flex items-center justify-between gap-2 px-3 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f3f4f6] text-[10.5px] font-semibold tabular-nums text-[#6b7280]">
                          {idx + 1}
                        </span>
                        <span
                          className={cn(
                            "truncate text-[13px] font-medium",
                            isOn ? "text-[#111827]" : "text-[#9ca3af] line-through"
                          )}
                        >
                          {sectionNames[key]}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          aria-label={`Move ${sectionNames[key]} up`}
                          onClick={() => moveSection(idx, -1)}
                          className="inline-flex h-6.5 w-6.5 cursor-pointer items-center justify-center rounded border border-[#e5e7eb] text-[11px] text-[#374151] hover:bg-[#f3f4f6] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={idx === sectionOrder.length - 1}
                          aria-label={`Move ${sectionNames[key]} down`}
                          onClick={() => moveSection(idx, 1)}
                          className="inline-flex h-6.5 w-6.5 cursor-pointer items-center justify-center rounded border border-[#e5e7eb] text-[11px] text-[#374151] hover:bg-[#f3f4f6] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isOn}
                          aria-label={`Toggle ${sectionNames[key]}`}
                          onClick={() => toggleSection(key)}
                          className={cn(
                            "ml-1 inline-flex h-[20px] w-[36px] cursor-pointer items-center rounded-full p-[2px] transition-colors",
                            isOn ? "justify-end bg-[#111827]" : "justify-start bg-[#d1d5db]"
                          )}
                        >
                          <span className="h-[16px] w-[16px] rounded-full bg-white shadow-xs" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Footer hint */}
          <div className="flex items-center justify-between border-t border-[#eceef2] bg-[#fafbfc] px-4 py-2 text-[11px] text-[#6b7280]">
            <span>Matches your website theme automatically</span>
            <button
              type="button"
              onClick={() => handlePresetChange(preset)}
              className="cursor-pointer font-medium text-[#111827] hover:underline"
            >
              Reset
            </button>
          </div>
        </div>

        {/* RIGHT: Live Customer Website Reflecting Every Change */}
        <div className="overflow-hidden rounded-xl border border-[#d9dde5] bg-white shadow-[0_14px_38px_-18px_rgba(17,24,39,0.2)]">
          {/* Simulated browser chrome */}
          <div className="flex items-center justify-between gap-3 border-b border-[#eceef2] bg-[#fafbfc] px-3.5 py-2.5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#e5e7eb]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#e5e7eb]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#e5e7eb]" />
            </div>
            <div className="flex flex-1 items-center justify-center">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[#e5e7eb] bg-white px-3 py-0.5 font-mono text-[11.5px] text-[#374151]">
                <span className="text-[10px] text-[#12b76a]">●</span>
                {preset.domain}
              </span>
            </div>
            <span
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold transition-all duration-300",
                syncPulse
                  ? "bg-[#dcfce7] text-[#15803d]"
                  : "bg-[#f3f4f6] text-[#6b7280]"
              )}
            >
              {syncPulse ? "Updated!" : "Live site"}
            </span>
          </div>

          {/* Live Website Canvas */}
          <div
            className="transition-colors duration-300"
            style={{ backgroundColor: preset.pageBg, color: preset.text }}
          >
            {/* Dynamic Announcement Bar */}
            {announcementOn && (
              <div
                className="px-4 py-1.5 text-center text-[11px] font-medium transition-all"
                style={{
                  backgroundColor: preset.accent,
                  color: preset.accentText,
                }}
              >
                {announcementText || "Your live announcement appears here"}
              </div>
            )}

            {/* Mini Navbar */}
            <div
              className="flex items-center justify-between border-b px-4 py-2.5"
              style={{
                backgroundColor: preset.surfaceBg,
                borderColor: preset.border,
              }}
            >
              <span className="text-[13px] font-bold tracking-[-0.015em]">
                {preset.brand}
              </span>
              <span
                className="rounded px-2.5 py-1 text-[10.5px] font-semibold"
                style={{
                  backgroundColor: preset.accent,
                  color: preset.accentText,
                }}
              >
                {preset.cta}
              </span>
            </div>

            {/* Compact Hero */}
            <div
              className="px-5 py-5 transition-colors duration-300"
              style={{ backgroundColor: preset.heroBg, color: preset.heroText }}
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] opacity-75">
                Welcome to {preset.brand}
              </p>
              <p className="mt-1 text-[17px] font-bold leading-snug tracking-[-0.02em]">
                {highlightTitle || preset.highlightTitle}
              </p>
              <p className="mt-1 text-[11.5px] opacity-80">
                Direct orders &amp; enquiries on WhatsApp — zero commission.
              </p>
            </div>

            {/* Dynamically Reordered & Toggled Sections */}
            <div className="flex flex-col gap-3 p-4">
              {sectionOrder.map((key) => {
                if (!enabledSections[key]) return null;

                if (key === "highlights") {
                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-3 rounded-lg border px-3.5 py-3 transition-all"
                      style={{
                        backgroundColor: preset.surfaceBg,
                        borderColor: preset.border,
                      }}
                    >
                      <div className="min-w-0">
                        <p
                          className="text-[10px] font-semibold uppercase tracking-[0.06em]"
                          style={{ color: preset.muted }}
                        >
                          {preset.highlightLabel}
                        </p>
                        <p className="truncate text-[13.5px] font-semibold">
                          {highlightTitle || "—"}
                        </p>
                      </div>
                      <span
                        className="shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-bold tabular-nums"
                        style={{
                          backgroundColor: preset.accent,
                          color: preset.accentText,
                        }}
                      >
                        {highlightPrice || "—"}
                      </span>
                    </div>
                  );
                }

                if (key === "gallery") {
                  return (
                    <div
                      key={key}
                      className="rounded-lg border p-3 transition-all"
                      style={{
                        backgroundColor: preset.surfaceBg,
                        borderColor: preset.border,
                      }}
                    >
                      <p
                        className="mb-2 text-[10px] font-semibold uppercase tracking-[0.06em]"
                        style={{ color: preset.muted }}
                      >
                        {preset.galleryLabel}
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {preset.galleryTiles.map((color, i) => (
                          <div
                            key={i}
                            className="h-12 rounded-md border border-black/5"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={key}
                    className="rounded-lg border px-3.5 py-2.5 transition-all"
                    style={{
                      backgroundColor: preset.surfaceBg,
                      borderColor: preset.border,
                    }}
                  >
                    <p className="text-[11px] text-[#d97706]">★★★★★</p>
                    <p className="mt-0.5 text-[12px] font-medium">
                      &ldquo;{preset.reviewQuote}&rdquo;
                    </p>
                    <p
                      className="mt-0.5 text-[10.5px]"
                      style={{ color: preset.muted }}
                    >
                      — {preset.reviewAuthor}
                    </p>
                  </div>
                );
              })}

              {!sectionOrder.some((k) => enabledSections[k]) && (
                <div
                  className="rounded-lg border border-dashed px-4 py-6 text-center text-[12px]"
                  style={{ borderColor: preset.border, color: preset.muted }}
                >
                  All preview sections are hidden — flip any switch on the left to bring them back.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Trust Strip */}
      <div className="grid grid-cols-2 gap-4 border-t border-[#e5e7eb] bg-white px-6 py-4 text-[12.5px] text-[#525866] sm:grid-cols-4 sm:px-8">
        {[
          "Live preview side-by-side",
          "One-tap WhatsApp status banners",
          "Drag-and-drop page sections",
          "Built-in QR code for your counter",
        ].map((point) => (
          <div key={point} className="flex items-center gap-2">
            <svg
              className="h-3.5 w-3.5 shrink-0 text-[#111827]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
            <span>{point}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

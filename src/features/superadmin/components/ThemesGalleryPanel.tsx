"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { getThemePreviewPath } from "@/lib/preview";
import { categoryLabels, templates } from "@/templates";
import type { TemplateConfig } from "@/types/template";
import type { BusinessTypeEngineMap, TenantRecord } from "../types";

type SortMode = "niche" | "used" | "az";
type LayoutMode = "grid" | "table";

interface ThemesGalleryPanelProps {
  businessTypes: BusinessTypeEngineMap[];
  tenants: TenantRecord[];
  initialBtFilter?: string;
  onBtFilterChange?: (bt: string) => void;
}

export function ThemesGalleryPanel({
  businessTypes,
  tenants,
  initialBtFilter = "all",
  onBtFilterChange,
}: ThemesGalleryPanelProps) {
  const [query, setQuery] = useState("");
  const [btFilter, setBtFilter] = useState(initialBtFilter);
  const [sortMode, setSortMode] = useState<SortMode>("niche");
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("grid");
  const [previewTpl, setPreviewTpl] = useState<TemplateConfig | null>(null);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");

  useEffect(() => {
    setBtFilter(initialBtFilter);
  }, [initialBtFilter]);

  useEffect(() => {
    if (!previewTpl) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setPreviewTpl(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previewTpl]);

  function handleSelectBt(key: string) {
    setBtFilter(key);
    onBtFilterChange?.(key);
  }

  const usageByThemeKey = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of tenants) {
      if (t.isDemo) continue;
      const k = `${t.businessType}:${t.themeSlug}`;
      map.set(k, (map.get(k) ?? 0) + 1);
    }
    return map;
  }, [tenants]);

  const countsByBt = useMemo(() => {
    const map = new Map<string, number>();
    for (const tpl of templates) {
      map.set(tpl.category, (map.get(tpl.category) ?? 0) + 1);
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = templates.filter((tpl) => {
      if (btFilter !== "all" && tpl.category !== btFilter) return false;
      if (!q) return true;
      return (
        tpl.name.toLowerCase().includes(q) ||
        tpl.slug.toLowerCase().includes(q) ||
        (categoryLabels[tpl.category] ?? tpl.category)
          .toLowerCase()
          .includes(q)
      );
    });

    const sorted = [...list];
    if (sortMode === "az") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortMode === "used") {
      sorted.sort((a, b) => {
        const ua = usageByThemeKey.get(`${a.category}:${a.slug}`) ?? 0;
        const ub = usageByThemeKey.get(`${b.category}:${b.slug}`) ?? 0;
        return ub - ua || a.name.localeCompare(b.name);
      });
    } else {
      sorted.sort(
        (a, b) =>
          a.category.localeCompare(b.category) || a.name.localeCompare(b.name)
      );
    }
    return sorted;
  }, [query, btFilter, sortMode, usageByThemeKey]);

  return (
    <div className="flex flex-col gap-4">
      {/* Business Type Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => handleSelectBt("all")}
          className={cn(
            "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition-colors",
            btFilter === "all"
              ? "border-[#111827] bg-[#111827] text-white"
              : "border-[#e2e5ea] bg-white text-[#4b5563] hover:border-[#cbd0d8] hover:text-[#111827]"
          )}
        >
          <span>All</span>
          <span className="tabular-nums opacity-70">{templates.length}</span>
        </button>

        {businessTypes.map((bt) => {
          const count = countsByBt.get(bt.key) ?? 0;
          const active = btFilter === bt.key;
          return (
            <button
              key={bt.key}
              type="button"
              onClick={() => handleSelectBt(bt.key)}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition-colors",
                active
                  ? "border-[#111827] bg-[#111827] text-white"
                  : "border-[#e2e5ea] bg-white text-[#4b5563] hover:border-[#cbd0d8] hover:text-[#111827]"
              )}
            >
              <span>{bt.name}</span>
              <span className="tabular-nums opacity-70">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Search + Sort + Grid/Table Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-[280px]">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9ca3af]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search theme name or slug…"
            className="h-9 w-full rounded-lg border border-[#e2e5ea] bg-white pl-9 pr-3 text-[13px] text-[#111827] placeholder-[#9ca3af] outline-none focus:border-[#111827]"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Sort themes"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="h-9 rounded-lg border border-[#e2e5ea] bg-white px-2.5 text-[12.5px] font-medium text-[#374151] outline-none focus:border-[#111827]"
          >
            <option value="niche">Sort: By niche</option>
            <option value="used">Sort: Most used</option>
            <option value="az">Sort: A–Z</option>
          </select>

          <div className="inline-flex rounded-lg border border-[#e2e5ea] bg-[#f8f9fb] p-0.5">
            {(["grid", "table"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setLayoutMode(mode)}
                aria-label={`${mode} view`}
                className={cn(
                  "inline-flex h-8 cursor-pointer items-center gap-1 rounded-md px-2.5 text-[12px] font-medium capitalize transition-colors",
                  layoutMode === mode
                    ? "bg-white text-[#111827] shadow-xs"
                    : "text-[#6b7280] hover:text-[#111827]"
                )}
              >
                {mode === "grid" ? (
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect width="7" height="7" x="3" y="3" rx="1" />
                    <rect width="7" height="7" x="14" y="3" rx="1" />
                    <rect width="7" height="7" x="14" y="14" rx="1" />
                    <rect width="7" height="7" x="3" y="14" rx="1" />
                  </svg>
                ) : (
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="8" x2="21" y1="6" y2="6" />
                    <line x1="8" x2="21" y1="12" y2="12" />
                    <line x1="8" x2="21" y1="18" y2="18" />
                    <line x1="3" x2="3.01" y1="6" y2="6" />
                    <line x1="3" x2="3.01" y1="12" y2="12" />
                    <line x1="3" x2="3.01" y1="18" y2="18" />
                  </svg>
                )}
                <span className="hidden sm:inline">{mode}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#d1d5db] bg-[#fafbfc] px-5 py-12 text-center text-[13px] text-[#6b7280]">
          No themes match your current filter.
        </div>
      ) : layoutMode === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((tpl) => {
            const usageCount =
              usageByThemeKey.get(`${tpl.category}:${tpl.slug}`) ?? 0;
            return (
              <article
                key={`${tpl.category}-${tpl.slug}`}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#e6e8ec] bg-white transition-all hover:border-[#cbd0d8] hover:shadow-md"
              >
                {/* Authentic mini-website visual preview */}
                <button
                  type="button"
                  onClick={() => {
                    setPreviewDevice("desktop");
                    setPreviewTpl(tpl);
                  }}
                  className="relative flex h-[126px] w-full cursor-pointer flex-col overflow-hidden border-b border-[#eceef2] p-3 text-left transition-transform"
                  style={{ backgroundColor: tpl.colors.bg }}
                >
                  {/* Simulated top bar */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="h-2 w-12 rounded-full opacity-80"
                      style={{ backgroundColor: tpl.colors.text }}
                    />
                    <span
                      className="h-3.5 w-10 rounded-full"
                      style={{ backgroundColor: tpl.colors.accent }}
                    />
                  </div>
                  {/* Simulated hero block */}
                  <div
                    className="mt-2.5 flex flex-1 flex-col justify-between rounded-lg p-2.5"
                    style={{
                      backgroundColor: tpl.colors.heroBg,
                      color: tpl.colors.heroText,
                      borderRadius: "8px",
                    }}
                  >
                    <div className="flex flex-col gap-1">
                      <span
                        className="h-2 w-20 rounded-full opacity-90"
                        style={{ backgroundColor: tpl.colors.heroText }}
                      />
                      <span
                        className="h-1.5 w-28 rounded-full opacity-50"
                        style={{ backgroundColor: tpl.colors.heroText }}
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-4 flex-1 rounded opacity-90"
                        style={{ backgroundColor: tpl.colors.surface }}
                      />
                      <span
                        className="h-4 flex-1 rounded opacity-90"
                        style={{ backgroundColor: tpl.colors.surface }}
                      />
                      <span
                        className="h-4 flex-1 rounded opacity-90"
                        style={{ backgroundColor: tpl.colors.surface }}
                      />
                    </div>
                  </div>
                  {/* Hover preview chip */}
                  <span className="absolute right-2.5 top-2.5 rounded-md bg-black/65 px-2 py-0.5 text-[10.5px] font-medium text-white opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100">
                    Preview
                  </span>
                </button>

                {/* Metadata + actions */}
                <div className="flex flex-1 flex-col gap-3 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-[13.5px] font-semibold text-[#111827]">
                        {tpl.name}
                      </h3>
                      <p className="truncate font-mono text-[11px] text-[#868c98]">
                        {tpl.slug}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md bg-[#f3f4f6] px-1.5 py-0.5 text-[10.5px] font-medium text-[#4b5563]">
                      {categoryLabels[tpl.category] ?? tpl.category}
                    </span>
                  </div>

                  <div className="mt-auto flex items-center justify-between border-t border-[#f1f3f5] pt-2.5 text-[12px]">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        {[
                          tpl.colors.bg,
                          tpl.colors.heroBg,
                          tpl.colors.accent,
                        ].map((color, idx) => (
                          <span
                            key={`${tpl.slug}-${idx}`}
                            title={color}
                            className="h-3.5 w-3.5 rounded-full border border-black/10"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      <span className="tabular-nums text-[#6b7280]">
                        {usageCount} {usageCount === 1 ? "client" : "clients"}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 font-medium">
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewDevice("desktop");
                          setPreviewTpl(tpl);
                        }}
                        className="cursor-pointer text-[#111827] hover:underline"
                      >
                        Preview
                      </button>
                      <a
                        href={getThemePreviewPath(tpl.category, tpl.slug)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#6b7280] hover:text-[#111827]"
                        title="Open in new tab"
                      >
                        ↗
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#eceef2] bg-[#fafbfc] text-[11.5px] font-medium text-[#6b7280]">
                  <th className="py-2.5 pl-5 pr-4 font-medium">Theme</th>
                  <th className="px-4 py-2.5 font-medium">Business type</th>
                  <th className="px-4 py-2.5 font-medium">Palette</th>
                  <th className="px-4 py-2.5 text-right font-medium">Clients</th>
                  <th className="py-2.5 pl-4 pr-5 text-right font-medium">
                    Preview
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f3f5] text-[13px]">
                {filtered.map((tpl) => {
                  const usageCount =
                    usageByThemeKey.get(`${tpl.category}:${tpl.slug}`) ?? 0;
                  return (
                    <tr
                      key={`${tpl.category}-${tpl.slug}`}
                      className="transition-colors hover:bg-[#f8f9fb]"
                    >
                      <td className="py-3 pl-5 pr-4">
                        <p className="font-medium text-[#111827]">{tpl.name}</p>
                        <p className="font-mono text-[11px] text-[#868c98]">
                          {tpl.slug}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-[#374151]">
                        {categoryLabels[tpl.category] ?? tpl.category}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          {[
                            tpl.colors.bg,
                            tpl.colors.heroBg,
                            tpl.colors.surface,
                            tpl.colors.accent,
                          ].map((color, idx) => (
                            <span
                              key={`${tpl.slug}-${idx}`}
                              title={color}
                              className="h-4 w-4 rounded border border-black/10"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[#374151]">
                        {usageCount}
                      </td>
                      <td className="py-3 pl-4 pr-5 text-right">
                        <div className="inline-flex items-center gap-3 text-[12.5px] font-medium">
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewDevice("desktop");
                              setPreviewTpl(tpl);
                            }}
                            className="cursor-pointer text-[#111827] hover:underline"
                          >
                            Quick view
                          </button>
                          <a
                            href={getThemePreviewPath(tpl.category, tpl.slug)}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#525866] hover:text-[#111827] hover:underline"
                          >
                            Open ↗
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* In-page Quick Preview Modal */}
      {previewTpl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewTpl(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Preview ${previewTpl.name}`}
            className="flex h-[88vh] w-full max-w-[1160px] flex-col overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white shadow-2xl"
          >
            {/* Modal topbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eceef2] px-5 py-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1">
                  {[
                    previewTpl.colors.bg,
                    previewTpl.colors.heroBg,
                    previewTpl.colors.accent,
                  ].map((c, idx) => (
                    <span
                      key={idx}
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
                <div>
                  <h3 className="text-[14px] font-semibold text-[#111827]">
                    {previewTpl.name}
                  </h3>
                  <p className="font-mono text-[11px] text-[#6b7280]">
                    {categoryLabels[previewTpl.category] ?? previewTpl.category} ·{" "}
                    {previewTpl.slug}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-lg border border-[#e5e7eb] bg-[#f8f9fb] p-0.5 text-[12px]">
                  {(["desktop", "mobile"] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setPreviewDevice(d)}
                      className={cn(
                        "h-7 cursor-pointer rounded-md px-2.5 font-medium capitalize transition-colors",
                        previewDevice === d
                          ? "bg-white text-[#111827] shadow-xs"
                          : "text-[#6b7280] hover:text-[#111827]"
                      )}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                <a
                  href={getThemePreviewPath(previewTpl.category, previewTpl.slug)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-8 items-center rounded-lg border border-[#e5e7eb] bg-white px-3 text-[12px] font-medium text-[#111827] hover:bg-[#f3f4f6]"
                >
                  Open tab ↗
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewTpl(null)}
                  aria-label="Close preview"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[18px] text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827]"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Live iframe stage */}
            <div className="flex flex-1 items-center justify-center overflow-auto bg-[#f3f4f6] p-4">
              <div
                className={cn(
                  "h-full overflow-hidden border border-[#d1d5db] bg-white shadow-lg transition-all duration-200",
                  previewDevice === "mobile"
                    ? "w-[390px] max-w-full rounded-[28px]"
                    : "w-full rounded-xl"
                )}
              >
                <iframe
                  key={`${previewTpl.category}-${previewTpl.slug}-${previewDevice}`}
                  src={getThemePreviewPath(previewTpl.category, previewTpl.slug)}
                  title={`${previewTpl.name} live preview`}
                  className="h-full w-full border-0"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

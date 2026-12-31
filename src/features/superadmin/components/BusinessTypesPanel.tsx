"use client";

import { useEffect, useMemo, useState } from "react";
import { templates } from "@/templates";
import type { BusinessTypeEngineMap, TenantRecord } from "../types";

export interface SectionMatrixLite {
  definitions: Array<{ key: string; name: string; isActive: boolean }>;
  mappings: Array<{ businessTypeKey: string; sectionKey: string; enabled: boolean }>;
}

interface BusinessTypesPanelProps {
  businessTypes: BusinessTypeEngineMap[];
  tenants: TenantRecord[];
  matrix: SectionMatrixLite | null;
  onJumpToThemes: (btKey: string) => void;
  onJumpToSections: (btKey: string) => void;
}

export function BusinessTypesPanel({
  businessTypes,
  tenants,
  matrix,
  onJumpToThemes,
  onJumpToSections,
}: BusinessTypesPanelProps) {
  const [query, setQuery] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const enriched = useMemo(() => {
    const activeDefsCount =
      matrix?.definitions.filter((d) => d.isActive).length ?? 0;

    return businessTypes.map((bt) => {
      const liveSites = tenants.filter(
        (t) => !t.isDemo && t.businessType === bt.key
      ).length;
      const btThemes = templates.filter((tpl) => tpl.category === bt.key);
      const enabledSections = matrix
        ? matrix.mappings.filter(
            (m) => m.businessTypeKey === bt.key && m.enabled
          ).length
        : null;
      return {
        bt,
        liveSites,
        btThemes,
        enabledSections,
        totalSections: activeDefsCount,
      };
    });
  }, [businessTypes, tenants, matrix]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return enriched;
    return enriched.filter(
      (item) =>
        item.bt.name.toLowerCase().includes(q) ||
        item.bt.key.toLowerCase().includes(q) ||
        item.bt.primaryCta.toLowerCase().includes(q)
    );
  }, [enriched, query]);

  const selected = useMemo(
    () => enriched.find((i) => i.bt.key === selectedKey) ?? null,
    [enriched, selectedKey]
  );

  useEffect(() => {
    if (!selectedKey) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSelectedKey(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedKey]);

  return (
    <div className="flex flex-col gap-4">
      {/* Compact toolbar */}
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
            placeholder="Search business types…"
            className="h-9 w-full rounded-lg border border-[#e2e5ea] bg-white pl-9 pr-3 text-[13px] text-[#111827] placeholder-[#9ca3af] outline-none transition-colors focus:border-[#111827]"
          />
        </div>
        <p className="text-[12px] text-[#6b7280]">
          Click any business type to inspect engine labels &amp; jump to its setup.
        </p>
      </div>

      {/* Scalable row-based table (never breaks horizontally with 50+ BTs) */}
      <section className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#eceef2] bg-[#fafbfc] text-[11.5px] font-medium text-[#6b7280]">
                <th className="py-2.5 pl-5 pr-4 font-medium">Business type</th>
                <th className="px-4 py-2.5 font-medium">Primary CTA</th>
                <th className="px-4 py-2.5 font-medium">Themes</th>
                <th className="px-4 py-2.5 font-medium">Sections</th>
                <th className="px-4 py-2.5 text-right font-medium">Live sites</th>
                <th className="py-2.5 pl-4 pr-5 text-right font-medium">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f3f5] text-[13px]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-[13px] text-[#6b7280]"
                  >
                    No business types match &ldquo;{query}&rdquo;.
                  </td>
                </tr>
              ) : (
                filtered.map(
                  ({ bt, liveSites, btThemes, enabledSections, totalSections }) => (
                    <tr
                      key={bt.key}
                      onClick={() => setSelectedKey(bt.key)}
                      className="cursor-pointer transition-colors hover:bg-[#f8f9fb]"
                    >
                      <td className="py-3 pl-5 pr-4">
                        <p className="font-semibold text-[#111827]">{bt.name}</p>
                        <p className="font-mono text-[11px] text-[#868c98]">
                          {bt.key}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-[#374151]">
                        {bt.primaryCta}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex -space-x-1">
                            {btThemes.slice(0, 4).map((tpl) => (
                              <span
                                key={tpl.slug}
                                title={tpl.name}
                                className="h-4 w-4 rounded-full border border-white ring-1 ring-black/10"
                                style={{ backgroundColor: tpl.colors.accent }}
                              />
                            ))}
                          </span>
                          <span className="text-[12px] tabular-nums text-[#525866]">
                            {btThemes.length}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#374151]">
                        {enabledSections !== null && totalSections > 0 ? (
                          <span className="inline-flex items-center rounded-md bg-[#f3f4f6] px-2 py-0.5 text-[11.5px] font-medium text-[#374151]">
                            {enabledSections}/{totalSections}
                          </span>
                        ) : (
                          <span className="text-[#9ca3af]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-medium tabular-nums text-[#111827]">
                        {liveSites}
                      </td>
                      <td
                        className="py-3 pl-4 pr-5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-3 text-[12px] font-medium">
                          <button
                            type="button"
                            onClick={() => onJumpToSections(bt.key)}
                            className="cursor-pointer text-[#525866] hover:text-[#111827] hover:underline"
                          >
                            Sections
                          </button>
                          <button
                            type="button"
                            onClick={() => onJumpToThemes(bt.key)}
                            className="cursor-pointer text-[#525866] hover:text-[#111827] hover:underline"
                          >
                            Themes
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedKey(bt.key)}
                            className="cursor-pointer text-[#111827] hover:underline"
                          >
                            Inspect
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                )
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Slide-over Inspector Drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[1px]"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedKey(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selected.bt.name} details`}
            className="flex h-full w-full max-w-[440px] flex-col border-l border-[#e6e8ec] bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-[#eceef2] px-6 py-4">
              <div>
                <h3 className="text-[16px] font-semibold text-[#111827]">
                  {selected.bt.name}
                </h3>
                <p className="mt-0.5 font-mono text-[11.5px] text-[#6b7280]">
                  {selected.bt.key} · {selected.liveSites} live{" "}
                  {selected.liveSites === 1 ? "site" : "sites"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedKey(null)}
                aria-label="Close inspector"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827]"
              >
                ×
              </button>
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-5">
              {/* Quick stats */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-lg border border-[#eceef2] bg-[#fafbfc] p-3">
                  <p className="text-[11px] font-medium text-[#6b7280]">Themes</p>
                  <p className="mt-0.5 text-[18px] font-semibold tabular-nums text-[#111827]">
                    {selected.btThemes.length}
                  </p>
                </div>
                <div className="rounded-lg border border-[#eceef2] bg-[#fafbfc] p-3">
                  <p className="text-[11px] font-medium text-[#6b7280]">
                    Sections
                  </p>
                  <p className="mt-0.5 text-[18px] font-semibold tabular-nums text-[#111827]">
                    {selected.enabledSections !== null &&
                    selected.totalSections > 0
                      ? `${selected.enabledSections}/${selected.totalSections}`
                      : "—"}
                  </p>
                </div>
                <div className="rounded-lg border border-[#eceef2] bg-[#fafbfc] p-3">
                  <p className="text-[11px] font-medium text-[#6b7280]">
                    Live sites
                  </p>
                  <p className="mt-0.5 text-[18px] font-semibold tabular-nums text-[#111827]">
                    {selected.liveSites}
                  </p>
                </div>
              </div>

              {/* Engine label mappings */}
              <div>
                <h4 className="mb-2 text-[12px] font-semibold uppercase tracking-[0.04em] text-[#6b7280]">
                  Engine label mapping
                </h4>
                <dl className="divide-y divide-[#f1f3f5] rounded-xl border border-[#eceef2]">
                  {(
                    [
                      ["Catalogue", selected.bt.labels.catalogue],
                      ["Highlights board", selected.bt.labels.highlights],
                      ["Request form", selected.bt.labels.requestForm],
                      ["Schedule", selected.bt.labels.schedule],
                      ["Team", selected.bt.labels.team],
                      ["Primary CTA", selected.bt.primaryCta],
                    ] as const
                  ).map(([label, val]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between gap-4 px-4 py-2.5 text-[13px]"
                    >
                      <dt className="text-[#6b7280]">{label}</dt>
                      <dd className="text-right font-medium text-[#111827]">
                        {val}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Theme swatches */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h4 className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#6b7280]">
                    Assigned themes ({selected.btThemes.length})
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      const key = selected.bt.key;
                      setSelectedKey(null);
                      onJumpToThemes(key);
                    }}
                    className="cursor-pointer text-[12px] font-medium text-[#111827] hover:underline"
                  >
                    Open gallery →
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {selected.btThemes.map((tpl) => (
                    <div
                      key={tpl.slug}
                      className="flex items-center gap-2.5 rounded-lg border border-[#eceef2] px-3 py-2"
                    >
                      <div className="flex shrink-0 -space-x-1">
                        <span
                          className="h-4 w-4 rounded-full border border-white ring-1 ring-black/10"
                          style={{ backgroundColor: tpl.colors.heroBg }}
                        />
                        <span
                          className="h-4 w-4 rounded-full border border-white ring-1 ring-black/10"
                          style={{ backgroundColor: tpl.colors.accent }}
                        />
                      </div>
                      <span className="truncate text-[12.5px] font-medium text-[#111827]">
                        {tpl.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer CTAs */}
            <div className="flex items-center gap-2.5 border-t border-[#eceef2] bg-[#fafbfc] px-6 py-3.5">
              <button
                type="button"
                onClick={() => {
                  const key = selected.bt.key;
                  setSelectedKey(null);
                  onJumpToSections(key);
                }}
                className="h-9 flex-1 cursor-pointer rounded-lg bg-[#111827] text-[13px] font-medium text-white hover:bg-[#1f2937]"
              >
                Manage sections
              </button>
              <button
                type="button"
                onClick={() => {
                  const key = selected.bt.key;
                  setSelectedKey(null);
                  onJumpToThemes(key);
                }}
                className="h-9 flex-1 cursor-pointer rounded-lg border border-[#d1d5db] bg-white text-[13px] font-medium text-[#111827] hover:bg-[#f3f4f6]"
              >
                View themes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

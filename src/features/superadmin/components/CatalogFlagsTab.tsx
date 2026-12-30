"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { getThemePreviewPath } from "@/lib/preview";
import { categoryLabels, templates } from "@/templates";
import { useSuperadmin } from "../context/SuperadminContext";
import type { PlanTier } from "../types";
import { SectionsMatrixPanel } from "./SectionsMatrixPanel";
import { ToggleSwitch } from "./StatusBadge";

type SubView = "business-types" | "sections" | "themes" | "flags";

const TIERS: PlanTier[] = ["normal", "pro", "super"];

export function CatalogFlagsTab() {
  const { state, isSuperuser, toggleTierFeature } = useSuperadmin();
  const [subView, setSubView] = useState<SubView>("business-types");

  return (
    <div className="flex flex-col gap-5">
      {/* Clean underline tabs */}
      <div
        className="flex gap-6 border-b border-[#e6e8ec]"
        role="tablist"
        aria-label="Catalog sections"
      >
        {(
          [
            { id: "business-types", label: "Business types" },
            { id: "sections", label: "Sections" },
            { id: "themes", label: `Themes (${templates.length})` },
            { id: "flags", label: "Feature flags" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={subView === tab.id}
            onClick={() => setSubView(tab.id)}
            className={cn(
              "-mb-px cursor-pointer border-b-2 pb-2.5 text-[13.5px] font-medium transition-colors",
              subView === tab.id
                ? "border-[#111827] text-[#111827]"
                : "border-transparent text-[#6b7280] hover:text-[#111827]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Business Types comparison matrix (matches Doc Section 4) */}
      {subView === "sections" && <SectionsMatrixPanel />}

      {subView === "business-types" && (
        <section className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
          <div className="border-b border-[#eceef2] px-5 py-3.5">
            <h2 className="text-[14px] font-semibold text-[#111827]">
              Engine label mapping
            </h2>
            <p className="mt-0.5 text-[12px] text-[#6b7280]">
              Shared platform engines relabelled per Business Type.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#eceef2] bg-[#fafbfc] text-[11.5px] font-medium text-[#6b7280]">
                  <th className="py-2.5 pl-5 pr-4 font-medium">Engine</th>
                  {state.businessTypes.map((bt) => (
                    <th key={bt.key} className="px-4 py-2.5 font-medium">
                      <span className="text-[#111827]">{bt.name}</span>
                      <span className="ml-2 font-mono text-[10.5px] text-[#868c98]">
                        {
                          state.tenants.filter(
                            (t) => !t.isDemo && t.businessType === bt.key
                          ).length
                        }{" "}
                        sites
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f3f5] text-[13px]">
                {(
                  [
                    ["Catalogue", "catalogue"],
                    ["Highlights board", "highlights"],
                    ["Request form", "requestForm"],
                    ["Schedule", "schedule"],
                    ["Team", "team"],
                  ] as const
                ).map(([label, key]) => (
                  <tr key={key} className="hover:bg-[#f9fafb]">
                    <td className="py-3 pl-5 pr-4 font-medium text-[#525866]">
                      {label}
                    </td>
                    {state.businessTypes.map((bt) => (
                      <td key={bt.key} className="px-4 py-3 text-[#111827]">
                        {bt.labels[key]}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="bg-[#fafbfc]/60">
                  <td className="py-3 pl-5 pr-4 font-medium text-[#525866]">
                    Primary CTA
                  </td>
                  {state.businessTypes.map((bt) => (
                    <td
                      key={bt.key}
                      className="px-4 py-3 font-medium text-[#111827]"
                    >
                      {bt.primaryCta}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Themes table (live from src/templates) */}
      {subView === "themes" && (
        <section className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#eceef2] bg-[#fafbfc] text-[11.5px] font-medium text-[#6b7280]">
                  <th className="py-2.5 pl-5 pr-4 font-medium">Theme</th>
                  <th className="px-4 py-2.5 font-medium">Business type</th>
                  <th className="px-4 py-2.5 font-medium">Palette</th>
                  <th className="px-4 py-2.5 font-medium">Clients</th>
                  <th className="py-2.5 pl-4 pr-5 text-right font-medium">
                    Preview
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f3f5] text-[13px]">
                {templates.map((tpl) => {
                  const usageCount = state.tenants.filter(
                    (t) => !t.isDemo && t.themeSlug === tpl.slug
                  ).length;

                  return (
                    <tr
                      key={`${tpl.category}-${tpl.slug}`}
                      className="transition-colors hover:bg-[#f9fafb]"
                    >
                      <td className="py-3 pl-5 pr-4">
                        <p className="font-medium text-[#111827]">{tpl.name}</p>
                        <p className="font-mono text-[11px] text-[#868c98]">
                          {tpl.slug}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-[#374151]">
                        {categoryLabels[tpl.category]}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          {[
                            tpl.colors.bg,
                            tpl.colors.heroBg,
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
                      <td className="px-4 py-3 tabular-nums text-[#374151]">
                        {usageCount}
                      </td>
                      <td className="py-3 pl-4 pr-5 text-right">
                        <a
                          href={getThemePreviewPath(tpl.category, tpl.slug)}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[12.5px] font-medium text-[#525866] hover:text-[#111827] hover:underline"
                        >
                          Open ↗
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Tier feature flags matrix with real toggle switches */}
      {subView === "flags" && (
        <section className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eceef2] px-5 py-3.5">
            <div>
              <h2 className="text-[14px] font-semibold text-[#111827]">
                Feature defaults by tier
              </h2>
              <p className="mt-0.5 text-[12px] text-[#6b7280]">
                Per-tenant overrides can be set inside any tenant&apos;s drawer.
              </p>
            </div>
            {!isSuperuser && (
              <span className="text-[12px] font-medium text-[#6b7280]">
                Read-only (Support role)
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[660px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#eceef2] bg-[#fafbfc] text-[11.5px] font-medium text-[#6b7280]">
                  <th className="py-2.5 pl-5 pr-4 font-medium">Feature</th>
                  {TIERS.map((tier) => (
                    <th
                      key={tier}
                      className="px-4 py-2.5 text-center font-medium capitalize"
                    >
                      {tier}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f3f5] text-[13px]">
                {state.features.map((feature) => (
                  <tr key={feature.key} className="hover:bg-[#f9fafb]">
                    <td className="py-3 pl-5 pr-4">
                      <p className="font-medium text-[#111827]">
                        {feature.label}
                      </p>
                      <p className="text-[12px] text-[#6b7280]">
                        <span className="font-mono text-[11px] text-[#868c98]">
                          {feature.key}
                        </span>
                        {" — "}
                        {feature.description}
                      </p>
                    </td>
                    {TIERS.map((tier) => {
                      const enabled = Boolean(
                        state.tierFeatures[tier]?.[feature.key]
                      );
                      return (
                        <td key={tier} className="px-4 py-3 text-center">
                          <div className="inline-flex justify-center">
                            <ToggleSwitch
                              checked={enabled}
                              disabled={!isSuperuser}
                              label={`${feature.label} on ${tier} tier`}
                              onChange={() => toggleTierFeature(tier, feature.key)}
                            />
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

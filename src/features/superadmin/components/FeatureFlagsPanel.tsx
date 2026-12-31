"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import type { FeatureFlag, PlanTier, TierFeatureMatrix } from "../types";
import { ToggleSwitch } from "./StatusBadge";
import { UnsavedChangesBar, type PendingChangeItem } from "./UnsavedChangesBar";

const TIERS: PlanTier[] = ["normal", "pro", "super"];

interface SectionDefLite {
  key: string;
  name: string;
  requiredFeatureKey: string | null;
}

interface FeatureFlagsPanelProps {
  features: FeatureFlag[];
  tierFeatures: TierFeatureMatrix;
  sectionDefs: SectionDefLite[];
  isSuperuser: boolean;
  onSaveBatch: (
    changes: Array<{ planTier: PlanTier; featureKey: string; enabled: boolean }>
  ) => Promise<boolean>;
  onDirtyChange?: (dirty: boolean) => void;
}

function classifyFeatureGroup(f: FeatureFlag): string {
  const hay = `${f.key} ${f.label}`.toLowerCase();
  if (/gallery|video|photo|slide|hero|media|storage|carousel/.test(hay)) {
    return "Media & Showcase";
  }
  if (/enquir|inbox|request|whatsapp|review|google|lead|seo|domain|custom|analytics/.test(hay)) {
    return "Leads, Growth & Domain";
  }
  if (/team|branch|multi|schedule|hour|highlight|offer|catalog|menu|faq|about/.test(hay)) {
    return "Business Operations";
  }
  return "Platform & Branding";
}

const GROUP_ORDER = [
  "Platform & Branding",
  "Business Operations",
  "Media & Showcase",
  "Leads, Growth & Domain",
];

export function FeatureFlagsPanel({
  features,
  tierFeatures,
  sectionDefs,
  isSuperuser,
  onSaveBatch,
  onDirtyChange,
}: FeatureFlagsPanelProps) {
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  // Build pending changes list against live DB tierFeatures
  const pendingChanges = useMemo<PendingChangeItem[]>(() => {
    const list: PendingChangeItem[] = [];
    for (const [pairKey, nextVal] of Object.entries(draft)) {
      const [tier, fKey] = pairKey.split(":") as [PlanTier, string];
      const savedVal = Boolean(tierFeatures[tier]?.[fKey]);
      if (nextVal !== savedVal) {
        const label = features.find((f) => f.key === fKey)?.label ?? fKey;
        list.push({
          id: pairKey,
          label: `${label} (${tier})`,
          from: savedVal ? "On" : "Off",
          to: nextVal ? "On" : "Off",
        });
      }
    }
    return list;
  }, [draft, tierFeatures, features]);

  const isDirty = pendingChanges.length > 0;

  useEffect(() => {
    onDirtyChange?.(isDirty);
    return () => onDirtyChange?.(false);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    if (!isDirty) return;
    function onBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  function getEffectiveValue(tier: PlanTier, featureKey: string): boolean {
    const k = `${tier}:${featureKey}`;
    if (k in draft) return draft[k]!;
    return Boolean(tierFeatures[tier]?.[featureKey]);
  }

  function stageToggle(tier: PlanTier, featureKey: string) {
    if (!isSuperuser) return;
    const k = `${tier}:${featureKey}`;
    const saved = Boolean(tierFeatures[tier]?.[featureKey]);
    const current = getEffectiveValue(tier, featureKey);
    const next = !current;
    setDraft((prev) => {
      const copy = { ...prev };
      if (next === saved) delete copy[k];
      else copy[k] = next;
      return copy;
    });
  }

  async function handleSave() {
    if (!isDirty || saving) return;
    const payload = pendingChanges.map((item) => {
      const [planTier, featureKey] = item.id.split(":") as [PlanTier, string];
      return {
        planTier,
        featureKey,
        enabled: draft[item.id]!,
      };
    });
    setSaving(true);
    try {
      const ok = await onSaveBatch(payload);
      if (ok) setDraft({});
    } finally {
      setSaving(false);
    }
  }

  // Map feature_key -> section plugin names gated by it
  const gatedSectionsByFeature = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const def of sectionDefs) {
      if (!def.requiredFeatureKey) continue;
      const arr = map.get(def.requiredFeatureKey) ?? [];
      arr.push(def.key);
      map.set(def.requiredFeatureKey, arr);
    }
    return map;
  }, [sectionDefs]);

  const tierCounts = useMemo(() => {
    const counts: Record<PlanTier, number> = { normal: 0, pro: 0, super: 0 };
    for (const f of features) {
      for (const tier of TIERS) {
        const k = `${tier}:${f.key}`;
        const val = k in draft ? draft[k]! : Boolean(tierFeatures[tier]?.[f.key]);
        if (val) counts[tier] += 1;
      }
    }
    return counts;
  }, [features, tierFeatures, draft]);

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = !q
      ? features
      : features.filter(
          (f) =>
            f.label.toLowerCase().includes(q) ||
            f.key.toLowerCase().includes(q) ||
            f.description.toLowerCase().includes(q)
        );

    const map = new Map<string, FeatureFlag[]>();
    for (const f of filtered) {
      const g = classifyFeatureGroup(f);
      const arr = map.get(g) ?? [];
      arr.push(f);
      map.set(g, arr);
    }

    return GROUP_ORDER.filter((g) => map.has(g)).map((g) => ({
      title: g,
      items: map.get(g)!,
    }));
  }, [features, query]);

  return (
    <div className={cn("flex flex-col gap-4", isDirty && "pb-20")}>
      {/* Toolbar + Tier coverage summary */}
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
            placeholder="Search feature flags…"
            className="h-9 w-full rounded-lg border border-[#e2e5ea] bg-white pl-9 pr-3 text-[13px] text-[#111827] placeholder-[#9ca3af] outline-none focus:border-[#111827]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {TIERS.map((tier) => (
            <span
              key={tier}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#e6e8ec] bg-white px-2.5 text-[12px] text-[#525866]"
            >
              <span className="font-medium capitalize text-[#111827]">
                {tier}
              </span>
              <span className="tabular-nums text-[#6b7280]">
                {tierCounts[tier]}/{features.length}
              </span>
            </span>
          ))}
          {!isSuperuser && (
            <span className="rounded-lg bg-[#fffbeb] px-2.5 py-1 text-[11.5px] font-medium text-[#92400e]">
              Read-only
            </span>
          )}
        </div>
      </div>

      {/* Grouped, sticky-header matrix */}
      <section className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] border-collapse text-left">
            <thead className="sticky top-0 z-10">
              <tr className="border-b border-[#eceef2] bg-[#fafbfc] text-[11.5px] font-medium text-[#6b7280]">
                <th className="py-2.5 pl-5 pr-4 font-medium">
                  Feature flag &amp; linked sections
                </th>
                {TIERS.map((tier) => (
                  <th
                    key={tier}
                    className="w-[110px] px-4 py-2.5 text-center font-medium capitalize"
                  >
                    {tier}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f3f5] text-[13px]">
              {grouped.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-[13px] text-[#6b7280]"
                  >
                    No feature flags match &ldquo;{query}&rdquo;.
                  </td>
                </tr>
              ) : (
                grouped.flatMap((group) => [
                  <tr key={`group-${group.title}`} className="bg-[#f8f9fb]">
                    <td
                      colSpan={4}
                      className="px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.05em] text-[#6b7280]"
                    >
                      {group.title}
                      <span className="ml-2 font-normal text-[#9ca3af]">
                        {group.items.length}
                      </span>
                    </td>
                  </tr>,
                  ...group.items.map((feature) => {
                    const gated = gatedSectionsByFeature.get(feature.key) ?? [];
                    const rowDirty = TIERS.some(
                      (tier) => `${tier}:${feature.key}` in draft
                    );
                    return (
                      <tr
                        key={feature.key}
                        className={cn(
                          "transition-colors",
                          rowDirty ? "bg-[#fffbeb]/60" : "hover:bg-[#fafbfc]"
                        )}
                      >
                        <td className="py-3 pl-5 pr-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-medium text-[#111827]">
                              {feature.label}
                            </p>
                            <span className="font-mono text-[11px] text-[#868c98]">
                              {feature.key}
                            </span>
                            {gated.map((sKey) => (
                              <span
                                key={sKey}
                                className="rounded bg-[#fffbeb] px-1.5 py-[1px] text-[10px] font-medium text-[#92400e]"
                              >
                                Gates: {sKey}
                              </span>
                            ))}
                            {rowDirty && (
                              <span className="rounded bg-[#fef3c7] px-1.5 py-[1px] text-[10px] font-semibold text-[#92400e]">
                                Pending
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[12px] text-[#6b7280]">
                            {feature.description}
                          </p>
                        </td>
                        {TIERS.map((tier) => {
                          const enabled = getEffectiveValue(tier, feature.key);
                          const cellDirty = `${tier}:${feature.key}` in draft;
                          return (
                            <td key={tier} className="px-4 py-3 text-center">
                              <div
                                className={cn(
                                  "inline-flex justify-center rounded-full p-1 transition-all",
                                  cellDirty && "ring-2 ring-[#f59e0b]/70"
                                )}
                              >
                                <ToggleSwitch
                                  checked={enabled}
                                  disabled={!isSuperuser}
                                  label={`${feature.label} on ${tier} tier`}
                                  onChange={() => stageToggle(tier, feature.key)}
                                />
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  }),
                ])
              )}
            </tbody>
          </table>
        </div>
      </section>

      <p className="text-[12px] text-[#6b7280]">
        Toggle switches are staged locally until you click{" "}
        <strong className="font-medium text-[#374151]">Save changes</strong>.
        Per-tenant overrides remain editable inside each tenant&apos;s drawer.
      </p>

      {/* Bottom-right floating Save / Discard bar */}
      <UnsavedChangesBar
        variant="floating"
        changes={pendingChanges}
        saving={saving}
        onDiscard={() => setDraft({})}
        onSave={() => void handleSave()}
      />
    </div>
  );
}

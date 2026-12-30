"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { useTenantAdmin } from "../context/TenantAdminContext";
import type { TenantSectionConfig } from "../types";
import {
  AdminCard,
  AdminSwitch,
  EmptyState,
  SectionHeader,
  StatusPill,
} from "./ui";

export function SectionsTab() {
  const { workspace, tenantApi, patchWorkspace, hasFeature, showToast } =
    useTenantAdmin();
  const [saving, setSaving] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

  const defMap = useMemo(
    () => new Map((workspace?.sectionDefinitions ?? []).map((d) => [d.key, d])),
    [workspace?.sectionDefinitions]
  );

  const btEnabledKeys = useMemo(() => {
    const rows = workspace?.businessTypeSections ?? [];
    if (rows.length === 0) return null;
    return new Set(rows.filter((r) => r.enabled).map((r) => r.sectionKey));
  }, [workspace?.businessTypeSections]);

  const visibleSections = useMemo(() => {
    if (!workspace) return [];
    return workspace.sections.filter((sec) => {
      const def = defMap.get(sec.id);
      if (def && !def.isActive) return false;
      if (btEnabledKeys && !btEnabledKeys.has(sec.id)) return false;
      return true;
    });
  }, [workspace, defMap, btEnabledKeys]);

  if (!workspace) return null;

  function isLockedPosition(secId: string): boolean {
    const def = defMap.get(secId);
    return Boolean(def && (!def.isReorderable || def.positionLock));
  }

  async function persistSections(nextList: TenantSectionConfig[], toastMsg: string) {
    setSaving(true);
    try {
      const payload = {
        sections: nextList.map((s, position) => {
          const def = defMap.get(s.id);
          return {
            sectionKey: s.id,
            title: s.title,
            description: s.description,
            position,
            enabled: def?.isRequired ? true : s.enabled,
            settings: {},
          };
        }),
      };

      const saved = await tenantApi<TenantSectionConfig[]>("/api/tenant/sections", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      patchWorkspace((prev) => ({ ...prev, sections: saved }));
      showToast(toastMsg);
    } catch {
      // Handled + auto-synced by tenantApi
    } finally {
      setSaving(false);
    }
  }

  async function reorder(fromIdx: number, toIdx: number) {
    if (fromIdx === toIdx) return;
    if (fromIdx < 0 || toIdx < 0 || toIdx >= visibleSections.length) return;
    if (isLockedPosition(visibleSections[fromIdx].id)) return;
    if (isLockedPosition(visibleSections[toIdx].id)) return;

    const copy = [...visibleSections];
    const [moved] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, moved);
    await persistSections(copy, "Page layout order saved");
  }

  async function toggleSection(sec: TenantSectionConfig) {
    const def = defMap.get(sec.id);
    if (def?.isRequired) return;
    if (def?.requiredFeatureKey && !hasFeature(def.requiredFeatureKey)) return;

    const nextList = visibleSections.map((s) =>
      s.id === sec.id ? { ...s, enabled: !s.enabled } : s
    );
    await persistSections(
      nextList,
      sec.enabled ? "Section hidden" : "Section enabled"
    );
  }

  return (
    <div>
      <SectionHeader
        title="Page Layout"
        subtitle="Drag rows to reorder how sections appear on your home page, or toggle visibility. Header and Footer remain pinned."
      />

      {visibleSections.length === 0 ? (
        <EmptyState
          title="No configurable sections"
          description="Contact your Elite support team to enable sections for your business type."
        />
      ) : (
        <AdminCard className="overflow-hidden">
          <ul className="divide-y divide-[var(--adm-border-subtle)]">
            {visibleSections.map((sec, idx) => {
              const def = defMap.get(sec.id);
              const isRequired = Boolean(def?.isRequired);
              const posLocked = isLockedPosition(sec.id);
              const planLocked = Boolean(
                def?.requiredFeatureKey && !hasFeature(def.requiredFeatureKey)
              );
              const canMoveUp =
                !posLocked &&
                idx > 0 &&
                !isLockedPosition(visibleSections[idx - 1].id);
              const canMoveDown =
                !posLocked &&
                idx < visibleSections.length - 1 &&
                !isLockedPosition(visibleSections[idx + 1].id);
              const isDropTarget =
                overIdx === idx && dragIdx !== null && dragIdx !== idx && !posLocked;

              return (
                <li
                  key={sec.id}
                  draggable={!posLocked && !saving}
                  onDragStart={(e) => {
                    if (posLocked) {
                      e.preventDefault();
                      return;
                    }
                    setDragIdx(idx);
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onDragOver={(e) => {
                    if (posLocked || dragIdx === null) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                    if (overIdx !== idx) setOverIdx(idx);
                  }}
                  onDragLeave={() => {
                    if (overIdx === idx) setOverIdx(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragIdx !== null && !posLocked) {
                      void reorder(dragIdx, idx);
                    }
                    setDragIdx(null);
                    setOverIdx(null);
                  }}
                  onDragEnd={() => {
                    setDragIdx(null);
                    setOverIdx(null);
                  }}
                  className={cn(
                    "flex items-center justify-between gap-3 px-4 py-3 transition-colors sm:px-5",
                    dragIdx === idx && "opacity-45",
                    isDropTarget
                      ? "bg-[var(--adm-accent-soft)] outline-1 outline-dashed outline-[var(--adm-accent)]"
                      : "hover:bg-[var(--adm-surface-hover)]"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {/* Drag Handle */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-flex w-5 shrink-0 select-none justify-center text-[15px] leading-none text-[var(--adm-muted)]",
                        posLocked ? "opacity-25" : "cursor-grab active:cursor-grabbing"
                      )}
                      title={posLocked ? "Position pinned" : "Drag to reorder"}
                    >
                      ⋮⋮
                    </span>

                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--adm-surface-alt)] text-[11px] font-semibold tabular-nums text-[var(--adm-muted)]">
                      {idx + 1}
                    </span>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={
                            sec.enabled || isRequired
                              ? "truncate text-[13.5px] font-semibold text-[var(--adm-text)]"
                              : "truncate text-[13.5px] font-medium text-[var(--adm-muted)] line-through"
                          }
                        >
                          {sec.title}
                        </p>
                        {isRequired && <StatusPill tone="neutral">Pinned</StatusPill>}
                        {planLocked && <StatusPill tone="warn">Upgrade</StatusPill>}
                      </div>
                      {sec.description && (
                        <p className="truncate text-[12px] text-[var(--adm-muted)]">
                          {sec.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      disabled={!canMoveUp || saving}
                      onClick={() => void reorder(idx, idx - 1)}
                      aria-label={`Move ${sec.title} up`}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--adm-border)] bg-[var(--adm-bg)] text-[12px] text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)] disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={!canMoveDown || saving}
                      onClick={() => void reorder(idx, idx + 1)}
                      aria-label={`Move ${sec.title} down`}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[6px] border border-[var(--adm-border)] bg-[var(--adm-bg)] text-[12px] text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)] disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      ↓
                    </button>
                    <div className="ml-1.5">
                      <AdminSwitch
                        checked={isRequired ? true : sec.enabled}
                        disabled={isRequired || planLocked || saving}
                        onChange={() => void toggleSection(sec)}
                        label={`Show ${sec.title}`}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </AdminCard>
      )}
    </div>
  );
}

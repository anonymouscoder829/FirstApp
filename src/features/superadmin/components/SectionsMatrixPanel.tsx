"use client";

import { useEffect, useMemo, useState } from "react";
import { ApiClientError, apiRequest } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { useSuperadmin } from "../context/SuperadminContext";
import { ToggleSwitch } from "./StatusBadge";
import { UnsavedChangesBar, type PendingChangeItem } from "./UnsavedChangesBar";

export interface SectionDef {
  key: string;
  name: string;
  description: string;
  scope: "core" | "niche";
  requiredFeatureKey: string | null;
  isRequired: boolean;
  isReorderable: boolean;
  positionLock: "top" | "bottom" | null;
  defaultPosition: number;
  isActive: boolean;
}

export interface BtMapping {
  businessTypeKey: string;
  sectionKey: string;
  enabled: boolean;
  defaultEnabled: boolean;
  defaultPosition: number;
  labelOverride: string | null;
  descriptionOverride: string | null;
}

export interface SectionMatrixPayload {
  businessTypes: Array<{ id: string; key: string; name: string }>;
  definitions: SectionDef[];
  mappings: BtMapping[];
}

interface EditTarget {
  btKey: string;
  btName: string;
  def: SectionDef;
  mapping: BtMapping;
}

interface SectionsMatrixPanelProps {
  matrix: SectionMatrixPayload | null;
  loading: boolean;
  error: string | null;
  onMatrixChange: (next: SectionMatrixPayload) => void;
  onNotify: (msg: string) => void;
  initialBtKey?: string;
  onBtKeyChange?: (key: string) => void;
  onDirtyChange?: (dirty: boolean) => void;
}

type StatusFilter = "all" | "enabled" | "disabled" | "gated";

export function SectionsMatrixPanel({
  matrix,
  loading,
  error,
  onMatrixChange,
  onNotify,
  initialBtKey,
  onBtKeyChange,
  onDirtyChange,
}: SectionsMatrixPanelProps) {
  const { isSuperuser } = useSuperadmin();
  const [viewMode, setViewMode] = useState<"by-bt" | "compare">("by-bt");
  const [selectedBtKey, setSelectedBtKey] = useState<string>(
    initialBtKey && initialBtKey !== "all" ? initialBtKey : ""
  );
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [savingBatch, setSavingBatch] = useState(false);

  // Buffered ON/OFF section toggles keyed by `${btKey}:${sectionKey}`
  const [enabledDraft, setEnabledDraft] = useState<Record<string, boolean>>({});

  // Inline drag-and-drop order state for the selected Business Type
  const [orderDraft, setOrderDraft] = useState<string[]>([]);
  const [orderDirty, setOrderDirty] = useState(false);
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);

  // Edit slide-over drawer state
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editDefaultEnabled, setEditDefaultEnabled] = useState(true);
  const [editSaving, setEditSaving] = useState(false);

  // Copy setup modal state
  const [copyOpen, setCopyOpen] = useState(false);
  const [copySourceKey, setCopySourceKey] = useState("");
  const [copyBusy, setCopyBusy] = useState(false);

  // Sync external BT selection (e.g. from Business Types drawer jump link)
  useEffect(() => {
    if (initialBtKey && initialBtKey !== "all") {
      setSelectedBtKey(initialBtKey);
      setViewMode("by-bt");
    }
  }, [initialBtKey]);

  // Default to first BT once matrix loads
  useEffect(() => {
    if (!matrix || matrix.businessTypes.length === 0) return;
    if (
      !selectedBtKey ||
      !matrix.businessTypes.some((b) => b.key === selectedBtKey)
    ) {
      setSelectedBtKey(matrix.businessTypes[0]!.key);
    }
  }, [matrix, selectedBtKey]);

  const defByKey = useMemo(() => {
    const map = new Map<string, SectionDef>();
    for (const d of matrix?.definitions ?? []) map.set(d.key, d);
    return map;
  }, [matrix]);

  const mappingByPair = useMemo(() => {
    const map = new Map<string, BtMapping>();
    for (const m of matrix?.mappings ?? []) {
      map.set(`${m.businessTypeKey}:${m.sectionKey}`, m);
    }
    return map;
  }, [matrix]);

  // Reset inline order draft whenever matrix or selected BT changes
  useEffect(() => {
    if (!matrix || !selectedBtKey) return;
    const ordered = matrix.definitions
      .filter((d) => d.isActive && !d.positionLock)
      .sort((a, b) => {
        const ma = mappingByPair.get(`${selectedBtKey}:${a.key}`);
        const mb = mappingByPair.get(`${selectedBtKey}:${b.key}`);
        const pa = ma?.defaultPosition ?? a.defaultPosition;
        const pb = mb?.defaultPosition ?? b.defaultPosition;
        return pa - pb;
      })
      .map((d) => d.key);
    setOrderDraft(ordered);
    setOrderDirty(false);
  }, [matrix, selectedBtKey, mappingByPair]);

  useEffect(() => {
    if (!editTarget && !copyOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setEditTarget(null);
        setCopyOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editTarget, copyOpen]);

  function selectBt(key: string) {
    setSelectedBtKey(key);
    onBtKeyChange?.(key);
  }

  function getEffectiveEnabled(btKey: string, sectionKey: string): boolean {
    const k = `${btKey}:${sectionKey}`;
    if (k in enabledDraft) return enabledDraft[k]!;
    return Boolean(mappingByPair.get(k)?.enabled);
  }

  function stageToggle(btKey: string, def: SectionDef) {
    if (!isSuperuser || def.isRequired) return;
    const k = `${btKey}:${def.key}`;
    const saved = Boolean(mappingByPair.get(k)?.enabled);
    const next = !getEffectiveEnabled(btKey, def.key);
    setEnabledDraft((prev) => {
      const copy = { ...prev };
      if (next === saved) delete copy[k];
      else copy[k] = next;
      return copy;
    });
  }

  const pendingChanges = useMemo<PendingChangeItem[]>(() => {
    const list: PendingChangeItem[] = [];
    for (const [pairKey, nextVal] of Object.entries(enabledDraft)) {
      const [btKey, sectionKey] = pairKey.split(":");
      const saved = Boolean(mappingByPair.get(pairKey)?.enabled);
      if (nextVal !== saved) {
        const defName = defByKey.get(sectionKey!)?.name ?? sectionKey;
        const btName =
          matrix?.businessTypes.find((b) => b.key === btKey)?.name ?? btKey;
        list.push({
          id: pairKey,
          label: `${defName} (${btName})`,
          from: saved ? "On" : "Off",
          to: nextVal ? "On" : "Off",
        });
      }
    }
    if (orderDirty && selectedBtKey) {
      const btName =
        matrix?.businessTypes.find((b) => b.key === selectedBtKey)?.name ??
        selectedBtKey;
      list.push({
        id: `order:${selectedBtKey}`,
        label: `Section order (${btName})`,
        from: "saved",
        to: "reordered",
      });
    }
    return list;
  }, [enabledDraft, mappingByPair, defByKey, matrix, orderDirty, selectedBtKey]);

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

  function discardAll() {
    setEnabledDraft({});
    if (matrix && selectedBtKey) {
      const ordered = matrix.definitions
        .filter((d) => d.isActive && !d.positionLock)
        .sort((a, b) => {
          const ma = mappingByPair.get(`${selectedBtKey}:${a.key}`);
          const mb = mappingByPair.get(`${selectedBtKey}:${b.key}`);
          return (
            (ma?.defaultPosition ?? a.defaultPosition) -
            (mb?.defaultPosition ?? b.defaultPosition)
          );
        })
        .map((d) => d.key);
      setOrderDraft(ordered);
      setOrderDirty(false);
    }
  }

  async function saveAllPending() {
    if (!isSuperuser || !isDirty || !matrix || savingBatch) return;
    setSavingBatch(true);
    try {
      let latest = matrix;
      const toggleEntries = Object.entries(enabledDraft).filter(([k, next]) => {
        return next !== Boolean(mappingByPair.get(k)?.enabled);
      });

      for (const [pairKey, nextEnabled] of toggleEntries) {
        const [businessTypeKey, sectionKey] = pairKey.split(":");
        const res = await apiRequest<SectionMatrixPayload>(
          "/api/admin/catalog/business-type-sections",
          {
            method: "PUT",
            body: JSON.stringify({
              businessTypeKey,
              sectionKey,
              enabled: nextEnabled,
            }),
          }
        );
        latest = res.data;
      }

      if (orderDirty && selectedBtKey) {
        const enabledOrderedKeys = orderDraft.filter((k) => {
          const pairKey = `${selectedBtKey}:${k}`;
          if (pairKey in enabledDraft) return enabledDraft[pairKey]!;
          return Boolean(mappingByPair.get(pairKey)?.enabled);
        });
        if (enabledOrderedKeys.length > 0) {
          const res = await apiRequest<SectionMatrixPayload>(
            "/api/admin/catalog/business-type-sections/reorder",
            {
              method: "POST",
              body: JSON.stringify({
                businessTypeKey: selectedBtKey,
                orderedSectionKeys: enabledOrderedKeys,
              }),
            }
          );
          latest = res.data;
        }
      }

      onMatrixChange(latest);
      setEnabledDraft({});
      setOrderDirty(false);
      onNotify(
        pendingChanges.length === 1
          ? "Saved 1 section change — live sites updated."
          : `Saved ${pendingChanges.length} section changes — live sites updated.`
      );
    } catch (err) {
      onNotify(
        err instanceof ApiClientError
          ? err.message
          : "Could not save section changes."
      );
    } finally {
      setSavingBatch(false);
    }
  }

  function openEditor(
    btKey: string,
    btName: string,
    def: SectionDef,
    mapping: BtMapping
  ) {
    setEditTarget({ btKey, btName, def, mapping });
    setEditLabel(mapping.labelOverride ?? "");
    setEditDesc(mapping.descriptionOverride ?? "");
    setEditDefaultEnabled(mapping.defaultEnabled);
  }

  async function saveEditor() {
    if (!editTarget || !isSuperuser || editSaving) return;
    setEditSaving(true);
    try {
      const res = await apiRequest<SectionMatrixPayload>(
        "/api/admin/catalog/business-type-sections",
        {
          method: "PUT",
          body: JSON.stringify({
            businessTypeKey: editTarget.btKey,
            sectionKey: editTarget.def.key,
            enabled: editTarget.mapping.enabled,
            defaultEnabled: editTarget.def.isRequired
              ? true
              : editDefaultEnabled,
            labelOverride: editLabel.trim() || null,
            descriptionOverride: editDesc.trim() || null,
          }),
        }
      );
      onMatrixChange(res.data);
      onNotify(
        `Saved ${editTarget.def.name} settings for ${editTarget.btName}.`
      );
      setEditTarget(null);
    } catch (err) {
      onNotify(
        err instanceof ApiClientError ? err.message : "Could not save changes."
      );
    } finally {
      setEditSaving(false);
    }
  }

  function handleDrop(targetKey: string) {
    if (!dragKey || dragKey === targetKey) {
      setDragKey(null);
      setDragOverKey(null);
      return;
    }
    setOrderDraft((prev) => {
      const from = prev.indexOf(dragKey);
      const to = prev.indexOf(targetKey);
      if (from < 0 || to < 0) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved!);
      return next;
    });
    setOrderDirty(true);
    setDragKey(null);
    setDragOverKey(null);
  }

  function moveBy(sectionKey: string, delta: -1 | 1) {
    setOrderDraft((prev) => {
      const idx = prev.indexOf(sectionKey);
      const nextIdx = idx + delta;
      if (idx < 0 || nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[nextIdx]] = [copy[nextIdx]!, copy[idx]!];
      return copy;
    });
    setOrderDirty(true);
  }

  async function executeCopySetup() {
    if (!matrix || !copySourceKey || !selectedBtKey || copyBusy) return;
    setCopyBusy(true);
    try {
      let latest = matrix;
      const reorderable = matrix.definitions.filter(
        (d) => d.isActive && !d.positionLock
      );
      for (const def of matrix.definitions) {
        if (!def.isActive || def.isRequired) continue;
        const src = mappingByPair.get(`${copySourceKey}:${def.key}`);
        if (!src) continue;
        const res = await apiRequest<SectionMatrixPayload>(
          "/api/admin/catalog/business-type-sections",
          {
            method: "PUT",
            body: JSON.stringify({
              businessTypeKey: selectedBtKey,
              sectionKey: def.key,
              enabled: src.enabled,
              defaultEnabled: src.defaultEnabled,
              labelOverride: src.labelOverride,
              descriptionOverride: src.descriptionOverride,
            }),
          }
        );
        latest = res.data;
      }

      const orderedEnabled = reorderable
        .filter((d) => mappingByPair.get(`${copySourceKey}:${d.key}`)?.enabled)
        .sort((a, b) => {
          const ma = mappingByPair.get(`${copySourceKey}:${a.key}`);
          const mb = mappingByPair.get(`${copySourceKey}:${b.key}`);
          return (ma?.defaultPosition ?? 0) - (mb?.defaultPosition ?? 0);
        })
        .map((d) => d.key);

      if (orderedEnabled.length > 0) {
        const res = await apiRequest<SectionMatrixPayload>(
          "/api/admin/catalog/business-type-sections/reorder",
          {
            method: "POST",
            body: JSON.stringify({
              businessTypeKey: selectedBtKey,
              orderedSectionKeys: orderedEnabled,
            }),
          }
        );
        latest = res.data;
      }

      onMatrixChange(latest);
      setCopyOpen(false);
      onNotify(`Copied section setup from ${copySourceKey} to ${selectedBtKey}.`);
    } catch (err) {
      onNotify(
        err instanceof ApiClientError
          ? err.message
          : "Failed to copy section setup."
      );
    } finally {
      setCopyBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-[#e6e8ec] bg-white py-16">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#d1d5db] border-t-[#111827]" />
      </div>
    );
  }

  if (!matrix) {
    return (
      <div className="rounded-xl border border-[#e6e8ec] bg-white px-5 py-10 text-center text-[13px] text-[#6b7280]">
        {error || "Unable to load section catalog."}
      </div>
    );
  }

  const activeBt =
    matrix.businessTypes.find((b) => b.key === selectedBtKey) ??
    matrix.businessTypes[0];
  const activeDefs = matrix.definitions.filter((d) => d.isActive);
  const pinnedTopDefs = activeDefs.filter((d) => d.positionLock === "top");
  const pinnedBottomDefs = activeDefs.filter((d) => d.positionLock === "bottom");

  const q = query.trim().toLowerCase();
  const canDrag = !q && statusFilter === "all" && isSuperuser;

  function matchesFilter(def: SectionDef, btKey: string): boolean {
    const m = mappingByPair.get(`${btKey}:${def.key}`);
    const enabled = Boolean(m?.enabled);
    if (statusFilter === "enabled" && !enabled) return false;
    if (statusFilter === "disabled" && enabled) return false;
    if (statusFilter === "gated" && !def.requiredFeatureKey) return false;
    if (!q) return true;
    return (
      def.name.toLowerCase().includes(q) ||
      def.key.toLowerCase().includes(q) ||
      (m?.labelOverride ?? "").toLowerCase().includes(q) ||
      def.description.toLowerCase().includes(q)
    );
  }

  const compareDefs = activeDefs.filter((def) => {
    if (statusFilter === "gated" && !def.requiredFeatureKey) return false;
    if (!q) return true;
    return (
      def.name.toLowerCase().includes(q) ||
      def.key.toLowerCase().includes(q) ||
      def.description.toLowerCase().includes(q)
    );
  });

  const renderSectionRow = (def: SectionDef, options: { draggable: boolean; idx?: number; total?: number }) => {
    const btKey = activeBt!.key;
    const pairKey = `${btKey}:${def.key}`;
    const mapping = mappingByPair.get(pairKey);
    const enabled = getEffectiveEnabled(btKey, def.key);
    const rowDirty = pairKey in enabledDraft;
    const isDragging = dragKey === def.key;
    const isOver = dragOverKey === def.key && dragKey !== def.key;

    return (
      <li
        key={def.key}
        draggable={options.draggable}
        onDragStart={() => options.draggable && setDragKey(def.key)}
        onDragOver={(e) => {
          if (!options.draggable) return;
          e.preventDefault();
          if (dragOverKey !== def.key) setDragOverKey(def.key);
        }}
        onDragLeave={() => {
          if (dragOverKey === def.key) setDragOverKey(null);
        }}
        onDrop={() => options.draggable && handleDrop(def.key)}
        onDragEnd={() => {
          setDragKey(null);
          setDragOverKey(null);
        }}
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors sm:flex-nowrap sm:px-5",
          isDragging && "opacity-45",
          isOver && "border-t-2 border-t-[#111827] bg-[#f8f9fb]",
          !isOver && rowDirty && "bg-[#fffbeb]/60",
          !isOver && !rowDirty && "hover:bg-[#fafbfc]"
        )}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          {/* Drag handle OR pinned indicator */}
          {options.draggable ? (
            <span
              title="Drag to reorder"
              className="mt-0.5 inline-flex h-7 w-5 shrink-0 cursor-grab items-center justify-center text-[#9ca3af] hover:text-[#374151] active:cursor-grabbing"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <circle cx="9" cy="6" r="1.6" />
                <circle cx="15" cy="6" r="1.6" />
                <circle cx="9" cy="12" r="1.6" />
                <circle cx="15" cy="12" r="1.6" />
                <circle cx="9" cy="18" r="1.6" />
                <circle cx="15" cy="18" r="1.6" />
              </svg>
            </span>
          ) : (
            <span
              title="Pinned position"
              className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#f3f4f6] text-[10px] font-semibold text-[#6b7280]"
            >
              {def.positionLock === "top" ? "↑" : def.positionLock === "bottom" ? "↓" : "·"}
            </span>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={cn(
                  "text-[13.5px] font-semibold",
                  enabled ? "text-[#111827]" : "text-[#6b7280]"
                )}
              >
                {mapping?.labelOverride || def.name}
              </span>
              <span className="font-mono text-[11px] text-[#868c98]">
                {def.key}
              </span>
              {def.isRequired && (
                <span className="rounded bg-[#f3f4f6] px-1.5 py-[1px] text-[10px] font-medium text-[#4b5563]">
                  Required
                </span>
              )}
              {def.positionLock && (
                <span className="rounded bg-[#f3f4f6] px-1.5 py-[1px] text-[10px] font-medium text-[#6b7280]">
                  Pinned {def.positionLock}
                </span>
              )}
              {def.requiredFeatureKey && (
                <span className="rounded bg-[#fffbeb] px-1.5 py-[1px] text-[10px] font-medium text-[#92400e]">
                  Plan: {def.requiredFeatureKey}
                </span>
              )}
              {enabled && mapping && !mapping.defaultEnabled && (
                <span className="rounded bg-[#f3f4f6] px-1.5 py-[1px] text-[10px] font-medium text-[#6b7280]">
                  Off for new sites
                </span>
              )}
              {mapping?.labelOverride && (
                <span className="rounded bg-[#eff6ff] px-1.5 py-[1px] text-[10px] font-medium text-[#1d4ed8]">
                  Custom label
                </span>
              )}
              {rowDirty && (
                <span className="rounded bg-[#fef3c7] px-1.5 py-[1px] text-[10px] font-semibold text-[#92400e]">
                  Pending
                </span>
              )}
            </div>
            <p className="mt-0.5 line-clamp-1 text-[12px] text-[#6b7280]">
              {mapping?.descriptionOverride || def.description}
            </p>
          </div>
        </div>

        {/* Right actions */}
        <div className="flex shrink-0 items-center gap-2.5 pl-8 sm:pl-0">
          {options.draggable && typeof options.idx === "number" && typeof options.total === "number" && (
            <div className="hidden items-center gap-0.5 sm:inline-flex">
              <button
                type="button"
                disabled={options.idx === 0}
                onClick={() => moveBy(def.key, -1)}
                aria-label={`Move ${def.name} up`}
                className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[11px] text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827] disabled:cursor-not-allowed disabled:opacity-30"
              >
                ↑
              </button>
              <button
                type="button"
                disabled={options.idx === options.total - 1}
                onClick={() => moveBy(def.key, 1)}
                aria-label={`Move ${def.name} down`}
                className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded text-[11px] text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827] disabled:cursor-not-allowed disabled:opacity-30"
              >
                ↓
              </button>
            </div>
          )}

          {mapping && enabled && isSuperuser && (
            <button
              type="button"
              onClick={() => openEditor(btKey, activeBt!.name, def, mapping)}
              className="inline-flex h-7 cursor-pointer items-center rounded-md border border-[#e2e5ea] bg-white px-2.5 text-[12px] font-medium text-[#374151] hover:border-[#cbd0d8] hover:text-[#111827]"
            >
              Edit
            </button>
          )}

          <div
            className={cn(
              "inline-flex rounded-full p-0.5 transition-all",
              rowDirty && "ring-2 ring-[#f59e0b]/70"
            )}
          >
            <ToggleSwitch
              checked={enabled}
              disabled={!isSuperuser || def.isRequired || savingBatch}
              onChange={() => stageToggle(btKey, def)}
              label={`Toggle ${def.name} for ${activeBt!.name}`}
            />
          </div>
        </div>
      </li>
    );
  };

  return (
    <div className={cn("flex flex-col gap-4", isDirty && "pb-20")}>
      {/* Top Controls: View Mode + Search + Copy Setup */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-lg border border-[#e2e5ea] bg-[#f8f9fb] p-0.5">
            {(
              [
                { id: "by-bt", label: "By business type" },
                { id: "compare", label: "Compare all" },
              ] as const
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={cn(
                  "h-8 cursor-pointer rounded-md px-3 text-[12.5px] font-medium transition-colors",
                  viewMode === mode.id
                    ? "bg-white text-[#111827] shadow-xs"
                    : "text-[#6b7280] hover:text-[#111827]"
                )}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sections…"
            className="h-9 w-[200px] rounded-lg border border-[#e2e5ea] bg-white px-3 text-[12.5px] text-[#111827] placeholder-[#9ca3af] outline-none focus:border-[#111827]"
          />
        </div>

        <div className="flex items-center gap-2">
          {viewMode === "by-bt" && activeBt && isSuperuser && (
            <button
              type="button"
              onClick={() => {
                const other = matrix.businessTypes.find(
                  (b) => b.key !== activeBt.key
                );
                setCopySourceKey(other?.key ?? "");
                setCopyOpen(true);
              }}
              className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#e2e5ea] bg-white px-3 text-[12.5px] font-medium text-[#374151] hover:border-[#cbd0d8] hover:text-[#111827]"
            >
              Copy setup from…
            </button>
          )}
        </div>
      </div>

      {viewMode === "by-bt" && activeBt ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[224px_1fr]">
          {/* Mobile BT Selector */}
          <div className="lg:hidden">
            <select
              aria-label="Select business type"
              value={activeBt.key}
              onChange={(e) => selectBt(e.target.value)}
              className="h-9.5 w-full rounded-lg border border-[#e2e5ea] bg-white px-3 text-[13px] font-medium text-[#111827] outline-none"
            >
              {matrix.businessTypes.map((bt) => {
                const count = activeDefs.filter(
                  (d) => mappingByPair.get(`${bt.key}:${d.key}`)?.enabled
                ).length;
                return (
                  <option key={bt.key} value={bt.key}>
                    {bt.name} ({count}/{activeDefs.length})
                  </option>
                );
              })}
            </select>
          </div>

          {/* Desktop BT Rail */}
          <aside className="hidden flex-col gap-1 rounded-xl border border-[#e6e8ec] bg-white p-2 lg:flex lg:self-start">
            <p className="px-2.5 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#868c98]">
              Business types ({matrix.businessTypes.length})
            </p>
            {matrix.businessTypes.map((bt) => {
              const count = activeDefs.filter(
                (d) => mappingByPair.get(`${bt.key}:${d.key}`)?.enabled
              ).length;
              const active = bt.key === activeBt.key;
              return (
                <button
                  key={bt.key}
                  type="button"
                  onClick={() => selectBt(bt.key)}
                  className={cn(
                    "flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors",
                    active
                      ? "bg-[#111827] font-medium text-white"
                      : "text-[#374151] hover:bg-[#f3f4f6]"
                  )}
                >
                  <span className="truncate">{bt.name}</span>
                  <span
                    className={cn(
                      "rounded px-1.5 py-[1px] text-[11px] tabular-nums",
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[#f3f4f6] text-[#6b7280]"
                    )}
                  >
                    {count}/{activeDefs.length}
                  </span>
                </button>
              );
            })}
          </aside>

          {/* Right Pane: Single Clean Reorderable Vertical List */}
          <section className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
            {/* Header + Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eceef2] px-4 py-3.5 sm:px-5">
              <div>
                <h2 className="text-[14.5px] font-semibold text-[#111827]">
                  {activeBt.name} homepage sections
                </h2>
                <p className="mt-0.5 text-[12px] text-[#6b7280]">
                  {canDrag
                    ? "Drag rows (⋮⋮) to set default page order, or toggle sections on/off."
                    : "Clear search/filters to reorder sections."}
                </p>
              </div>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "enabled", label: "Enabled" },
                    { id: "disabled", label: "Disabled" },
                    { id: "gated", label: "Plan-gated" },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setStatusFilter(pill.id)}
                    className={cn(
                      "h-7 cursor-pointer rounded-full border px-2.5 text-[11.5px] font-medium transition-colors",
                      statusFilter === pill.id
                        ? "border-[#111827] bg-[#111827] text-white"
                        : "border-[#e2e5ea] bg-white text-[#525866] hover:text-[#111827]"
                    )}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            </div>

            <ul className="divide-y divide-[#f1f3f5]">
              {pinnedTopDefs
                .filter((d) => matchesFilter(d, activeBt.key))
                .map((d) => renderSectionRow(d, { draggable: false }))}

              {(() => {
                const visibleMiddle = orderDraft
                  .map((k) => defByKey.get(k))
                  .filter(
                    (d): d is SectionDef =>
                      Boolean(d) && matchesFilter(d!, activeBt.key)
                  );
                return visibleMiddle.map((d, idx) =>
                  renderSectionRow(d, {
                    draggable: canDrag,
                    idx,
                    total: visibleMiddle.length,
                  })
                );
              })()}

              {pinnedBottomDefs
                .filter((d) => matchesFilter(d, activeBt.key))
                .map((d) => renderSectionRow(d, { draggable: false }))}
            </ul>
          </section>
        </div>
      ) : (
        /* Secondary Audit View: Sticky-Left-Column Comparison Matrix */
        <section className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eceef2] px-5 py-3.5">
            <div>
              <h2 className="text-[14px] font-semibold text-[#111827]">
                Cross-niche availability matrix
              </h2>
              <p className="mt-0.5 text-[12px] text-[#6b7280]">
                Scroll horizontally to audit all {matrix.businessTypes.length}{" "}
                business types. Switch to &ldquo;By business type&rdquo; to edit
                labels or reorder.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setStatusFilter((prev) => (prev === "gated" ? "all" : "gated"))
              }
              className={cn(
                "h-7 cursor-pointer rounded-full border px-2.5 text-[11.5px] font-medium transition-colors",
                statusFilter === "gated"
                  ? "border-[#111827] bg-[#111827] text-white"
                  : "border-[#e2e5ea] bg-white text-[#525866]"
              )}
            >
              Plan-gated only
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#eceef2] bg-[#fafbfc] text-[11.5px] font-medium text-[#6b7280]">
                  <th className="sticky left-0 z-10 min-w-[230px] border-r border-[#eceef2] bg-[#fafbfc] py-2.5 pl-5 pr-4 font-medium">
                    Section plugin
                  </th>
                  {matrix.businessTypes.map((bt) => (
                    <th
                      key={bt.key}
                      className="min-w-[104px] px-3 py-2.5 text-center font-medium"
                    >
                      {bt.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f3f5] text-[13px]">
                {compareDefs.map((def) => (
                  <tr key={def.key} className="group hover:bg-[#fafbfc]">
                    <td className="sticky left-0 z-10 border-r border-[#eceef2] bg-white py-3 pl-5 pr-4 group-hover:bg-[#fafbfc]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-medium text-[#111827]">
                          {def.name}
                        </span>
                        {def.isRequired && (
                          <span className="rounded bg-[#f3f4f6] px-1.5 py-[1px] text-[9.5px] font-medium text-[#4b5563]">
                            Req
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-[10.5px] text-[#868c98]">
                        {def.key}
                        {def.requiredFeatureKey
                          ? ` · ${def.requiredFeatureKey}`
                          : ""}
                      </p>
                    </td>
                    {matrix.businessTypes.map((bt) => {
                      const pairKey = `${bt.key}:${def.key}`;
                      const enabled = getEffectiveEnabled(bt.key, def.key);
                      const cellDirty = pairKey in enabledDraft;
                      return (
                        <td key={bt.key} className="px-3 py-3 text-center">
                          <div
                            className={cn(
                              "inline-flex justify-center rounded-full p-1 transition-all",
                              cellDirty && "ring-2 ring-[#f59e0b]/70"
                            )}
                          >
                            <ToggleSwitch
                              checked={enabled}
                              disabled={!isSuperuser || def.isRequired || savingBatch}
                              onChange={() => stageToggle(bt.key, def)}
                              label={`Toggle ${def.name} for ${bt.name}`}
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

      {/* Label / Description / Default-Enabled Editor Drawer */}
      {editTarget && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[1px]"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditTarget(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Configure ${editTarget.def.name}`}
            className="flex h-full w-full max-w-[420px] flex-col border-l border-[#e6e8ec] bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-[#eceef2] px-6 py-4">
              <div>
                <h3 className="text-[15px] font-semibold text-[#111827]">
                  {editTarget.def.name} · {editTarget.btName}
                </h3>
                <p className="mt-0.5 text-[12px] text-[#6b7280]">
                  Applies to {editTarget.btName} demos and new tenants.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                aria-label="Close"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#6b7280] hover:bg-[#f3f4f6]"
              >
                ×
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
              <label className="flex flex-col gap-1.5 text-[12px] font-medium text-[#374151]">
                <span>Label override</span>
                <input
                  type="text"
                  value={editLabel}
                  onChange={(e) => setEditLabel(e.target.value)}
                  placeholder={editTarget.def.name}
                  className="h-9 rounded-lg border border-[#d1d5db] px-3 text-[13px] text-[#111827] outline-none focus:border-[#111827]"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-[12px] font-medium text-[#374151]">
                <span>Description override</span>
                <textarea
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  placeholder={editTarget.def.description}
                  className="rounded-lg border border-[#d1d5db] p-2.5 text-[13px] text-[#111827] outline-none focus:border-[#111827]"
                />
              </label>

              {!editTarget.def.isRequired && (
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#eceef2] bg-[#fafbfc] px-3.5 py-3">
                  <div>
                    <p className="text-[12.5px] font-medium text-[#111827]">
                      Enabled by default
                    </p>
                    <p className="text-[11.5px] text-[#6b7280]">
                      Turned ON automatically for new {editTarget.btName} sites.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={editDefaultEnabled}
                    onChange={(e) => setEditDefaultEnabled(e.target.checked)}
                    className="h-4 w-4 accent-[#111827]"
                  />
                </label>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#eceef2] bg-[#fafbfc] px-6 py-3.5">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="h-9 cursor-pointer rounded-lg border border-[#d1d5db] bg-white px-3.5 text-[12.5px] font-medium text-[#374151] hover:bg-[#f3f4f6]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={editSaving}
                onClick={() => void saveEditor()}
                className="h-9 cursor-pointer rounded-lg bg-[#111827] px-4 text-[12.5px] font-medium text-white hover:bg-[#1f2937] disabled:opacity-60"
              >
                {editSaving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Copy Section Setup Modal */}
      {copyOpen && activeBt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[1px]"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !copyBusy) setCopyOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Copy section setup"
            className="w-full max-w-[410px] overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-xl"
          >
            <div className="border-b border-[#eceef2] px-5 py-4">
              <h3 className="text-[15px] font-semibold text-[#111827]">
                Copy setup into {activeBt.name}
              </h3>
              <p className="mt-1 text-[12px] leading-[1.5] text-[#6b7280]">
                Copies enabled sections, label overrides, default states, and
                section order from another business type.
              </p>
            </div>
            <div className="px-5 py-4">
              <label className="flex flex-col gap-1.5 text-[12px] font-medium text-[#374151]">
                <span>Copy from</span>
                <select
                  value={copySourceKey}
                  onChange={(e) => setCopySourceKey(e.target.value)}
                  className="h-9 rounded-lg border border-[#d1d5db] bg-white px-3 text-[13px] text-[#111827] outline-none"
                >
                  {matrix.businessTypes
                    .filter((b) => b.key !== activeBt.key)
                    .map((bt) => (
                      <option key={bt.key} value={bt.key}>
                        {bt.name}
                      </option>
                    ))}
                </select>
              </label>
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-[#eceef2] bg-[#fafbfc] px-5 py-3">
              <button
                type="button"
                disabled={copyBusy}
                onClick={() => setCopyOpen(false)}
                className="h-8.5 cursor-pointer rounded-lg border border-[#d1d5db] bg-white px-3.5 text-[12.5px] font-medium text-[#374151] hover:bg-[#f3f4f6] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={copyBusy || !copySourceKey}
                onClick={() => void executeCopySetup()}
                className="h-8.5 cursor-pointer rounded-lg bg-[#111827] px-4 text-[12.5px] font-medium text-white hover:bg-[#1f2937] disabled:opacity-60"
              >
                {copyBusy ? "Copying…" : "Copy setup"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unified bottom-right floating Save / Discard bar */}
      <UnsavedChangesBar
        variant="floating"
        changes={pendingChanges}
        saving={savingBatch}
        onDiscard={discardAll}
        onSave={() => void saveAllPending()}
      />
    </div>
  );
}

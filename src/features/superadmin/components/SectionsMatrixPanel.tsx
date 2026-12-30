"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiClientError, apiRequest } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { useSuperadmin } from "../context/SuperadminContext";
import { ToggleSwitch } from "./StatusBadge";

interface SectionDef {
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

interface BtMapping {
  businessTypeKey: string;
  sectionKey: string;
  enabled: boolean;
  defaultEnabled: boolean;
  defaultPosition: number;
  labelOverride: string | null;
  descriptionOverride: string | null;
}

interface SectionMatrixPayload {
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

export function SectionsMatrixPanel() {
  const { isSuperuser } = useSuperadmin();
  const [matrix, setMatrix] = useState<SectionMatrixPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"matrix" | "order">("matrix");
  const [orderBtKey, setOrderBtKey] = useState<string>("bakery");
  const [orderDraft, setOrderDraft] = useState<string[]>([]);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Edit drawer state
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editDefaultEnabled, setEditDefaultEnabled] = useState(true);
  const [editSaving, setEditSaving] = useState(false);

  const loadMatrix = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<SectionMatrixPayload>(
        "/api/admin/catalog/sections"
      );
      setMatrix(res.data);
      if (res.data.businessTypes.length > 0 && !orderBtKey) {
        setOrderBtKey(res.data.businessTypes[0]!.key);
      }
    } catch (err) {
      setFeedback(
        err instanceof ApiClientError
          ? err.message
          : "Failed to load section matrix."
      );
    } finally {
      setLoading(false);
    }
  }, [orderBtKey]);

  useEffect(() => {
    void loadMatrix();
  }, [loadMatrix]);

  // Populate reorderable section draft list whenever BT or matrix updates
  useEffect(() => {
    if (!matrix) return;
    const defMap = new Map(matrix.definitions.map((d) => [d.key, d]));
    const list = matrix.mappings
      .filter((m) => {
        if (m.businessTypeKey !== orderBtKey || !m.enabled) return false;
        const d = defMap.get(m.sectionKey);
        return d && !d.positionLock;
      })
      .sort((a, b) => a.defaultPosition - b.defaultPosition)
      .map((m) => m.sectionKey);
    setOrderDraft(list);
  }, [matrix, orderBtKey]);

  async function toggleSection(
    btKey: string,
    def: SectionDef,
    currentEnabled: boolean
  ) {
    if (!isSuperuser || def.isRequired) return;
    const key = `${btKey}:${def.key}`;
    setSavingKey(key);
    setFeedback(null);
    try {
      const res = await apiRequest<SectionMatrixPayload>(
        "/api/admin/catalog/business-type-sections",
        {
          method: "PUT",
          body: JSON.stringify({
            businessTypeKey: btKey,
            sectionKey: def.key,
            enabled: !currentEnabled,
          }),
        }
      );
      setMatrix(res.data);
      setFeedback(
        `${def.name} ${!currentEnabled ? "enabled" : "removed"} for ${btKey} — live sites and previews updated.`
      );
    } catch (err) {
      setFeedback(
        err instanceof ApiClientError
          ? err.message
          : "Could not update section."
      );
    } finally {
      setSavingKey(null);
    }
  }

  function openEditor(btKey: string, btName: string, def: SectionDef, mapping: BtMapping) {
    setEditTarget({ btKey, btName, def, mapping });
    setEditLabel(mapping.labelOverride ?? "");
    setEditDesc(mapping.descriptionOverride ?? "");
    setEditDefaultEnabled(mapping.defaultEnabled);
  }

  async function saveEditor() {
    if (!editTarget || !isSuperuser || editSaving) return;
    setEditSaving(true);
    setFeedback(null);
    try {
      const res = await apiRequest<SectionMatrixPayload>(
        "/api/admin/catalog/business-type-sections",
        {
          method: "PUT",
          body: JSON.stringify({
            businessTypeKey: editTarget.btKey,
            sectionKey: editTarget.def.key,
            enabled: editTarget.mapping.enabled,
            defaultEnabled: editTarget.def.isRequired ? true : editDefaultEnabled,
            labelOverride: editLabel.trim() || null,
            descriptionOverride: editDesc.trim() || null,
          }),
        }
      );
      setMatrix(res.data);
      setFeedback(
        `Saved ${editTarget.def.name} settings for ${editTarget.btName}.`
      );
      setEditTarget(null);
    } catch (err) {
      setFeedback(
        err instanceof ApiClientError ? err.message : "Could not save changes."
      );
    } finally {
      setEditSaving(false);
    }
  }

  function moveOrderItem(idx: number, direction: -1 | 1) {
    const nextIdx = idx + direction;
    if (nextIdx < 0 || nextIdx >= orderDraft.length) return;
    setOrderDraft((prev) => {
      const copy = [...prev];
      [copy[idx], copy[nextIdx]] = [copy[nextIdx]!, copy[idx]!];
      return copy;
    });
  }

  async function saveOrder() {
    if (!isSuperuser || orderDraft.length === 0) return;
    setSavingKey(`order:${orderBtKey}`);
    setFeedback(null);
    try {
      const res = await apiRequest<SectionMatrixPayload>(
        "/api/admin/catalog/business-type-sections/reorder",
        {
          method: "POST",
          body: JSON.stringify({
            businessTypeKey: orderBtKey,
            orderedSectionKeys: orderDraft,
          }),
        }
      );
      setMatrix(res.data);
      setFeedback(`Default section order saved for ${orderBtKey}.`);
    } catch (err) {
      setFeedback(
        err instanceof ApiClientError ? err.message : "Could not save order."
      );
    } finally {
      setSavingKey(null);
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
        {feedback || "Unable to load section matrix."}
      </div>
    );
  }

  const coreDefs = matrix.definitions.filter((d) => d.scope === "core");
  const nicheDefs = matrix.definitions.filter((d) => d.scope === "niche");
  const defByKey = new Map(matrix.definitions.map((d) => [d.key, d]));

  const getMapping = (btKey: string, sectionKey: string) =>
    matrix.mappings.find(
      (m) => m.businessTypeKey === btKey && m.sectionKey === sectionKey
    );

  const renderGroup = (title: string, subtitle: string, defs: SectionDef[]) => (
    <section className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
      <div className="border-b border-[#eceef2] px-5 py-3.5">
        <h2 className="text-[14px] font-semibold text-[#111827]">{title}</h2>
        <p className="mt-0.5 text-[12px] text-[#6b7280]">{subtitle}</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#eceef2] bg-[#fafbfc] text-[11.5px] font-medium text-[#6b7280]">
              <th className="py-2.5 pl-5 pr-4 font-medium">Section plugin</th>
              {matrix.businessTypes.map((bt) => (
                <th key={bt.key} className="px-4 py-2.5 text-center font-medium">
                  {bt.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1f3f5] text-[13px]">
            {defs.map((def) => (
              <tr key={def.key} className="hover:bg-[#f9fafb]">
                <td className="py-3 pl-5 pr-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-[#111827]">{def.name}</p>
                    <span className="font-mono text-[11px] text-[#868c98]">
                      {def.key}
                    </span>
                    {def.isRequired && (
                      <span className="rounded bg-[#f3f4f6] px-1.5 py-[1px] text-[10px] font-medium text-[#4b5563]">
                        Required
                      </span>
                    )}
                    {def.requiredFeatureKey && (
                      <span className="rounded bg-[#fffbeb] px-1.5 py-[1px] text-[10px] font-medium text-[#92400e]">
                        Plan: {def.requiredFeatureKey}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[12px] text-[#6b7280]">
                    {def.description}
                  </p>
                </td>
                {matrix.businessTypes.map((bt) => {
                  const mapping = getMapping(bt.key, def.key);
                  const enabled = Boolean(mapping?.enabled);
                  const busy = savingKey === `${bt.key}:${def.key}`;
                  return (
                    <td key={bt.key} className="px-4 py-3 text-center">
                      <div className="inline-flex flex-col items-center gap-1">
                        <ToggleSwitch
                          checked={enabled}
                          disabled={!isSuperuser || def.isRequired || busy}
                          onChange={() =>
                            void toggleSection(bt.key, def, enabled)
                          }
                          label={`Toggle ${def.name} for ${bt.name}`}
                        />
                        {mapping && enabled && (
                          <button
                            type="button"
                            disabled={!isSuperuser}
                            onClick={() =>
                              openEditor(bt.key, bt.name, def, mapping)
                            }
                            className={cn(
                              "max-w-[140px] truncate text-[10.5px] transition-colors",
                              isSuperuser
                                ? "cursor-pointer text-[#6b7280] hover:text-[#111827] hover:underline"
                                : "cursor-default text-[#9ca3af]"
                            )}
                          >
                            {mapping.labelOverride || "Configure"}
                            {!mapping.defaultEnabled ? " (off)" : ""}
                          </button>
                        )}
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
  );

  return (
    <div className="flex flex-col gap-5">
      {/* Mode switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-[#e5e7eb] bg-[#f8f9fb] p-1">
          {(
            [
              { id: "matrix", label: "Availability & labels" },
              { id: "order", label: "Default order" },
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

        {feedback && (
          <div
            role="status"
            className="rounded-lg border border-[#e5e7eb] bg-white px-3.5 py-2 text-[12.5px] text-[#374151]"
          >
            {feedback}
          </div>
        )}
      </div>

      {viewMode === "matrix" ? (
        <>
          {renderGroup(
            "Shared Engine Sections (Core)",
            "Click a toggle to add/remove a section per Business Type, or click its label below to customize heading, description, and default state for new tenants.",
            coreDefs
          )}

          {nicheDefs.length > 0 ? (
            renderGroup(
              "Business-Type Specific Sections (Niche Plugins)",
              "Optional bespoke plugins targeted to individual Business Types.",
              nicheDefs
            )
          ) : (
            <section className="rounded-xl border border-dashed border-[#d1d5db] bg-[#fafbfc] px-5 py-6 text-center">
              <p className="text-[13px] font-medium text-[#374151]">
                No niche-specific plugins active in this release
              </p>
              <p className="mt-1 text-[12px] text-[#6b7280]">
                Future plugins (e.g. pincode checker, BMI calculator, live gold rates) plug straight into this matrix automatically.
              </p>
            </section>
          )}
        </>
      ) : (
        <section className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eceef2] px-5 py-3.5">
            <div>
              <h2 className="text-[14px] font-semibold text-[#111827]">
                Default section order
              </h2>
              <p className="mt-0.5 text-[12px] text-[#6b7280]">
                Controls the default vertical order for new tenants and demo previews. Announcement/Header stay pinned at top and Footer at bottom.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                aria-label="Business type for ordering"
                value={orderBtKey}
                onChange={(e) => setOrderBtKey(e.target.value)}
                className="h-8.5 rounded-md border border-[#d1d5db] bg-white px-2.5 text-[12.5px] font-medium text-[#111827] outline-none"
              >
                {matrix.businessTypes.map((bt) => (
                  <option key={bt.key} value={bt.key}>
                    {bt.name}
                  </option>
                ))}
              </select>
              {isSuperuser && (
                <button
                  type="button"
                  disabled={savingKey === `order:${orderBtKey}`}
                  onClick={() => void saveOrder()}
                  className="h-8.5 cursor-pointer rounded-md bg-[#111827] px-3.5 text-[12.5px] font-medium text-white hover:bg-[#1f2937] disabled:opacity-60"
                >
                  {savingKey === `order:${orderBtKey}` ? "Saving…" : "Save order"}
                </button>
              )}
            </div>
          </div>

          <ul className="divide-y divide-[#f1f3f5]">
            {orderDraft.map((sectionKey, idx) => {
              const def = defByKey.get(sectionKey);
              const mapping = getMapping(orderBtKey, sectionKey);
              return (
                <li
                  key={sectionKey}
                  className="flex items-center justify-between gap-3 px-5 py-3 text-[13px]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="w-6 text-right font-mono text-[11.5px] tabular-nums text-[#868c98]">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#111827]">
                        {mapping?.labelOverride || def?.name || sectionKey}
                      </p>
                      <p className="truncate font-mono text-[11px] text-[#868c98]">
                        {sectionKey}
                      </p>
                    </div>
                  </div>
                  {isSuperuser && (
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveOrderItem(idx, -1)}
                        aria-label={`Move ${sectionKey} up`}
                        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#e5e7eb] text-[#374151] hover:bg-[#f3f4f6] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={idx === orderDraft.length - 1}
                        onClick={() => moveOrderItem(idx, 1)}
                        aria-label={`Move ${sectionKey} down`}
                        className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[#e5e7eb] text-[#374151] hover:bg-[#f3f4f6] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        ↓
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Label / Description / Default-Enabled Editor Modal */}
      {editTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-[1px]"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setEditTarget(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Configure ${editTarget.def.name}`}
            className="w-full max-w-[440px] overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-xl"
          >
            <div className="border-b border-[#eceef2] px-5 py-4">
              <h3 className="text-[15px] font-semibold text-[#111827]">
                {editTarget.def.name} · {editTarget.btName}
              </h3>
              <p className="mt-0.5 text-[12px] text-[#6b7280]">
                Applies to {editTarget.btName} demos and newly created tenants.
              </p>
            </div>

            <div className="flex flex-col gap-4 px-5 py-4">
              <label className="flex flex-col gap-1.5 text-[12px] font-medium text-[#374151]">
                <span>Label override</span>
                <input
                  type="text"
                  value={editLabel}
                  onChange={(e) => setEditLabel(e.target.value)}
                  placeholder={editTarget.def.name}
                  className="h-9 rounded-md border border-[#d1d5db] px-3 text-[13px] text-[#111827] outline-none focus:border-[#111827]"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-[12px] font-medium text-[#374151]">
                <span>Description override</span>
                <textarea
                  rows={2}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  placeholder={editTarget.def.description}
                  className="rounded-md border border-[#d1d5db] p-2.5 text-[13px] text-[#111827] outline-none focus:border-[#111827]"
                />
              </label>

              {!editTarget.def.isRequired && (
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#eceef2] bg-[#fafbfc] px-3.5 py-2.5">
                  <div>
                    <p className="text-[12.5px] font-medium text-[#111827]">
                      Enabled by default
                    </p>
                    <p className="text-[11.5px] text-[#6b7280]">
                      Turned ON automatically for new {editTarget.btName} tenants.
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

            <div className="flex items-center justify-end gap-2 border-t border-[#eceef2] bg-[#fafbfc] px-5 py-3">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="h-8.5 cursor-pointer rounded-md border border-[#d1d5db] bg-white px-3.5 text-[12.5px] font-medium text-[#374151] hover:bg-[#f3f4f6]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={editSaving}
                onClick={() => void saveEditor()}
                className="h-8.5 cursor-pointer rounded-md bg-[#111827] px-4 text-[12.5px] font-medium text-white hover:bg-[#1f2937] disabled:opacity-60"
              >
                {editSaving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

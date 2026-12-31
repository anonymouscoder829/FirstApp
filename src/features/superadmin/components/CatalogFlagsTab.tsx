"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiClientError, apiRequest } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { templates } from "@/templates";
import { useSuperadmin } from "../context/SuperadminContext";
import { BusinessTypesPanel } from "./BusinessTypesPanel";
import { ConfirmActionModal } from "./ConfirmActionModal";
import { FeatureFlagsPanel } from "./FeatureFlagsPanel";
import {
  SectionsMatrixPanel,
  type SectionMatrixPayload,
} from "./SectionsMatrixPanel";
import { ThemesGalleryPanel } from "./ThemesGalleryPanel";

type SubView = "business-types" | "sections" | "themes" | "flags";

const VALID_VIEWS = new Set<SubView>([
  "business-types",
  "sections",
  "themes",
  "flags",
]);

function readInitialUrlParams(): { view: SubView; bt: string } {
  if (typeof window === "undefined") return { view: "business-types", bt: "all" };
  const params = new URLSearchParams(window.location.search);
  const rawView = params.get("view") ?? "";
  const view = VALID_VIEWS.has(rawView as SubView)
    ? (rawView as SubView)
    : "business-types";
  const bt = params.get("bt")?.trim() || "all";
  return { view, bt };
}

export function CatalogFlagsTab() {
  const { state, isSuperuser, saveTierFeatures } = useSuperadmin();
  const [subView, setSubView] = useState<SubView>(() => readInitialUrlParams().view);
  const [selectedBt, setSelectedBt] = useState<string>(
    () => readInitialUrlParams().bt
  );
  const [activeDirty, setActiveDirty] = useState(false);
  const [pendingTab, setPendingTab] = useState<SubView | null>(null);

  // Shared section matrix fetched once for Business Types, Sections & Feature Flags
  const [matrix, setMatrix] = useState<SectionMatrixPayload | null>(null);
  const [matrixLoading, setMatrixLoading] = useState(true);
  const [matrixError, setMatrixError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Keep URL query params cleanly synced without polluting browser history
  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("view", subView);
    if (selectedBt && selectedBt !== "all") {
      url.searchParams.set("bt", selectedBt);
    } else {
      url.searchParams.delete("bt");
    }
    window.history.replaceState({}, "", url.toString());
  }, [subView, selectedBt]);

  useEffect(() => {
    let active = true;
    (async () => {
      setMatrixLoading(true);
      try {
        const res = await apiRequest<SectionMatrixPayload>(
          "/api/admin/catalog/sections"
        );
        if (active) setMatrix(res.data);
      } catch (err) {
        if (active) {
          setMatrixError(
            err instanceof ApiClientError
              ? err.message
              : "Failed to load section catalog."
          );
        }
      } finally {
        if (active) setMatrixLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const activeSectionsCount =
    matrix?.definitions.filter((d) => d.isActive).length ?? 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Compact Catalog Summary Strip */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-[#6b7280]">
        <span>
          <strong className="font-semibold tabular-nums text-[#111827]">
            {state.businessTypes.length}
          </strong>{" "}
          business types
        </span>
        <span aria-hidden="true" className="text-[#d1d5db]">
          ·
        </span>
        <span>
          <strong className="font-semibold tabular-nums text-[#111827]">
            {templates.length}
          </strong>{" "}
          themes
        </span>
        <span aria-hidden="true" className="text-[#d1d5db]">
          ·
        </span>
        <span>
          <strong className="font-semibold tabular-nums text-[#111827]">
            {activeSectionsCount || "—"}
          </strong>{" "}
          sections
        </span>
        <span aria-hidden="true" className="text-[#d1d5db]">
          ·
        </span>
        <span>
          <strong className="font-semibold tabular-nums text-[#111827]">
            {state.features.length}
          </strong>{" "}
          feature flags
        </span>
      </div>

      {/* Clean underline tabs */}
      <div
        className="flex gap-6 overflow-x-auto border-b border-[#e6e8ec]"
        role="tablist"
        aria-label="Catalog sections"
      >
        {(
          [
            {
              id: "business-types",
              label: `Business types (${state.businessTypes.length})`,
            },
            {
              id: "sections",
              label: activeSectionsCount
                ? `Sections (${activeSectionsCount})`
                : "Sections",
            },
            { id: "themes", label: `Themes (${templates.length})` },
            { id: "flags", label: `Feature flags (${state.features.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={subView === tab.id}
            onClick={() => {
              if (tab.id === subView) return;
              if (activeDirty) setPendingTab(tab.id);
              else setSubView(tab.id);
            }}
            className={cn(
              "-mb-px shrink-0 cursor-pointer border-b-2 pb-2.5 text-[13.5px] font-medium transition-colors",
              subView === tab.id
                ? "border-[#111827] text-[#111827]"
                : "border-transparent text-[#6b7280] hover:text-[#111827]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subView === "business-types" && (
        <BusinessTypesPanel
          businessTypes={state.businessTypes}
          tenants={state.tenants}
          matrix={matrix}
          onJumpToThemes={(btKey) => {
            setSelectedBt(btKey);
            setSubView("themes");
          }}
          onJumpToSections={(btKey) => {
            setSelectedBt(btKey);
            setSubView("sections");
          }}
        />
      )}

      {subView === "sections" && (
        <SectionsMatrixPanel
          matrix={matrix}
          loading={matrixLoading}
          error={matrixError}
          onMatrixChange={setMatrix}
          onNotify={showToast}
          initialBtKey={selectedBt}
          onBtKeyChange={setSelectedBt}
          onDirtyChange={setActiveDirty}
        />
      )}

      {subView === "themes" && (
        <ThemesGalleryPanel
          businessTypes={state.businessTypes}
          tenants={state.tenants}
          initialBtFilter={selectedBt}
          onBtFilterChange={setSelectedBt}
        />
      )}

      {subView === "flags" && (
        <FeatureFlagsPanel
          features={state.features}
          tierFeatures={state.tierFeatures}
          sectionDefs={matrix?.definitions ?? []}
          isSuperuser={isSuperuser}
          onSaveBatch={saveTierFeatures}
          onDirtyChange={setActiveDirty}
        />
      )}

      <ConfirmActionModal
        open={Boolean(pendingTab)}
        title="Discard unsaved changes?"
        description="You have unsaved changes in this view. Switching tabs now will discard them."
        confirmLabel="Discard & switch"
        cancelLabel="Keep editing"
        onCancel={() => setPendingTab(null)}
        onConfirm={() => {
          const target = pendingTab;
          setPendingTab(null);
          setActiveDirty(false);
          if (target) setSubView(target);
        }}
      />

      {/* Calm Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-[#e5e7eb] bg-white px-4 py-2.5 text-[13px] font-medium text-[#111827] shadow-lg"
        >
          <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#ecfdf3] text-[10px] font-bold text-[#067647]">
            ✓
          </span>
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss"
            className="ml-1 cursor-pointer text-[#6b7280] hover:text-[#111827]"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

export interface PendingChangeItem {
  id: string;
  label: string;
  from: string;
  to: string;
}

interface UnsavedChangesBarProps {
  changes: PendingChangeItem[];
  saving?: boolean;
  variant?: "floating" | "drawer";
  saveLabel?: string;
  onDiscard: () => void;
  onSave: () => void;
}

export function UnsavedChangesBar({
  changes,
  saving = false,
  variant = "floating",
  saveLabel = "Save changes",
  onDiscard,
  onSave,
}: UnsavedChangesBarProps) {
  const [showDiff, setShowDiff] = useState(false);

  if (changes.length === 0) return null;

  const countText =
    changes.length === 1
      ? "1 unsaved change"
      : `${changes.length} unsaved changes`;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        variant === "floating"
          ? "fixed bottom-5 right-5 z-40 w-[calc(100vw-2rem)] max-w-[440px] rounded-xl border border-[#f59e0b]/40 bg-white shadow-[0_14px_40px_-10px_rgba(17,24,39,0.22)]"
          : "shrink-0 border-t border-[#fde68a] bg-[#fffbeb]"
      )}
    >
      {/* Optional expandable diff summary */}
      {showDiff && (
        <div
          className={cn(
            "max-h-[180px] overflow-y-auto border-b px-4 py-2.5",
            variant === "floating"
              ? "border-[#f1f3f5] bg-[#fafbfc] rounded-t-xl"
              : "border-[#fde68a]/80 bg-white/80"
          )}
        >
          <ul className="flex flex-col gap-1.5 text-[12px]">
            {changes.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3"
              >
                <span className="truncate font-medium text-[#374151]">
                  {item.label}
                </span>
                <span className="shrink-0 font-mono text-[11px] text-[#6b7280]">
                  <span className="line-through opacity-75">{item.from}</span>
                  <span className="mx-1 text-[#9ca3af]">→</span>
                  <span className="font-semibold text-[#92400e]">{item.to}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Main action row */}
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 px-4 py-3",
          variant === "drawer" && "px-6"
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-[#d97706]"
          />
          <span className="truncate text-[13px] font-medium text-[#111827]">
            {countText}
          </span>
          <button
            type="button"
            onClick={() => setShowDiff((v) => !v)}
            className="cursor-pointer text-[11.5px] font-medium text-[#92400e] underline-offset-2 hover:underline"
          >
            {showDiff ? "Hide" : "Review"}
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              setShowDiff(false);
              onDiscard();
            }}
            className="inline-flex h-8 cursor-pointer items-center rounded-md border border-[#d1d5db] bg-white px-3 text-[12px] font-medium text-[#374151] transition-colors hover:bg-[#f3f4f6] disabled:opacity-50"
          >
            Discard
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              setShowDiff(false);
              onSave();
            }}
            className="inline-flex h-8 cursor-pointer items-center rounded-md bg-[#111827] px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#1f2937] disabled:opacity-60"
          >
            {saving ? "Saving…" : saveLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

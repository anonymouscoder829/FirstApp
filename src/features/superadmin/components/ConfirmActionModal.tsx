"use client";

import { useEffect } from "react";
import { cn } from "@/lib/cn";

interface ConfirmActionModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmActionModal({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  tone = "danger",
  busy = false,
  onCancel,
  onConfirm,
}: ConfirmActionModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !busy) onCancel();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="sa-confirm-title"
        className="w-full max-w-[400px] overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-2xl"
      >
        <div className="px-5 py-4">
          <h3
            id="sa-confirm-title"
            className="text-[15.5px] font-semibold text-[#111827]"
          >
            {title}
          </h3>
          <p className="mt-1.5 text-[13px] leading-[1.55] text-[#6b7280]">
            {description}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#eceef2] bg-[#fafbfc] px-5 py-3">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-[#d1d5db] bg-white px-3.5 text-[12.5px] font-medium text-[#374151] hover:bg-[#f3f4f6] disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={cn(
              "inline-flex h-8.5 cursor-pointer items-center rounded-lg px-3.5 text-[12.5px] font-semibold text-white disabled:opacity-60",
              tone === "danger"
                ? "bg-[#b42318] hover:bg-[#912018]"
                : "bg-[#111827] hover:bg-[#1f2937]"
            )}
          >
            {busy ? "Please wait…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { FormEvent, useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { useSuperadmin } from "../context/SuperadminContext";
import { formatShortDate } from "../lib/format";
import type { PaymentMode, TenantRecord } from "../types";

interface MarkPaidModalProps {
  tenant: TenantRecord;
  onClose: () => void;
}

const DURATION_OPTIONS = [
  { label: "1 month", days: 30 },
  { label: "3 months", days: 90 },
  { label: "1 year", days: 365 },
];

const PAYMENT_MODES: PaymentMode[] = ["UPI", "Bank transfer", "Cash", "Card"];

export function MarkPaidModal({ tenant, onClose }: MarkPaidModalProps) {
  const { recordPayment } = useSuperadmin();

  const defaultAmount =
    tenant.billing.lastAmount ??
    (tenant.planTier === "super" ? 2400 : tenant.planTier === "pro" ? 1499 : 899);

  const [amount, setAmount] = useState(String(defaultAmount));
  const [mode, setMode] = useState<PaymentMode>(
    tenant.billing.paymentMode ?? "UPI"
  );
  const [extendDays, setExtendDays] = useState(30);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) return;

    const duration =
      DURATION_OPTIONS.find((opt) => opt.days === extendDays)?.label ??
      `${extendDays} days`;

    await recordPayment({
      tenantId: tenant.id,
      amount: numeric,
      mode,
      extendDays,
      periodLabel: duration,
      notes: notes.trim(),
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[1px]"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mark-paid-title"
        className="w-full max-w-[432px] overflow-hidden rounded-xl border border-[#e5e7eb] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.18)]"
      >
        <div className="flex items-start justify-between border-b border-[#eceef2] px-5 py-4">
          <div>
            <h2
              id="mark-paid-title"
              className="text-[15px] font-semibold text-[#111827]"
            >
              Record manual payment
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#6b7280]">
              {tenant.businessName} ·{" "}
              <span className="font-mono text-[11.5px]">
                {tenant.subdomain}.elite.com
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-md p-1 text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827]"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-5">
          <p className="rounded-md bg-[#f8f9fb] px-3 py-2 text-[12.5px] text-[#525866]">
            Current expiry:{" "}
            <strong className="font-medium text-[#111827]">
              {formatShortDate(tenant.billing.subscriptionEndsOn)}
            </strong>{" "}
            — sets status to Active.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pay-amount"
                className="text-[12px] font-medium text-[#374151]"
              >
                Amount (₹)
              </label>
              <input
                id="pay-amount"
                type="number"
                min={1}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="h-9 rounded-md border border-[#d1d5db] px-3 text-[13px] tabular-nums outline-none focus:border-[#111827]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pay-mode"
                className="text-[12px] font-medium text-[#374151]"
              >
                Payment mode
              </label>
              <select
                id="pay-mode"
                value={mode}
                onChange={(e) => setMode(e.target.value as PaymentMode)}
                className="h-9 rounded-md border border-[#d1d5db] bg-white px-2.5 text-[13px] outline-none focus:border-[#111827]"
              >
                {PAYMENT_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[12px] font-medium text-[#374151]">
              Extend by
            </span>
            <div className="grid grid-cols-3 gap-2">
              {DURATION_OPTIONS.map((opt) => (
                <button
                  key={opt.days}
                  type="button"
                  onClick={() => setExtendDays(opt.days)}
                  className={cn(
                    "h-8.5 cursor-pointer rounded-md border text-[12.5px] font-medium transition-colors",
                    extendDays === opt.days
                      ? "border-[#111827] bg-[#111827] text-white"
                      : "border-[#d1d5db] bg-white text-[#374151] hover:bg-[#f9fafb]"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="pay-notes"
              className="text-[12px] font-medium text-[#374151]"
            >
              Reference note{" "}
              <span className="font-normal text-[#868c98]">(optional)</span>
            </label>
            <input
              id="pay-notes"
              type="text"
              placeholder="UPI ref or receipt number"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="h-9 rounded-md border border-[#d1d5db] px-3 text-[13px] outline-none focus:border-[#111827]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[#eceef2] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-8.5 cursor-pointer rounded-md border border-[#d1d5db] bg-white px-3.5 text-[12.5px] font-medium text-[#374151] hover:bg-[#f9fafb]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-8.5 cursor-pointer rounded-md bg-[#111827] px-3.5 text-[12.5px] font-medium text-white hover:bg-[#1f2937]"
            >
              Save payment
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

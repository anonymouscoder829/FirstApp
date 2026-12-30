"use client";

import { FormEvent, useEffect, useState } from "react";
import { ApiClientError, apiRequest } from "@/lib/api/client";
import type { BusinessCategory } from "@/types/template";
import { useDemoSelection } from "./DemoSelectionContext";

const categoryToLabel: Record<BusinessCategory, string> = {
  bakery: "Bakery",
  gym: "Gym",
  salon: "Salon",
};

export function BookDemoForm() {
  const ctx = useDemoSelection();
  const bookedTheme = ctx?.bookedTheme ?? null;
  const bookedPlan = ctx?.bookedPlan ?? null;
  const preferredBusinessType = ctx?.preferredBusinessType ?? null;
  const clearBookedTheme = ctx?.clearBookedTheme;
  const clearBookedPlan = ctx?.clearBookedPlan;
  const openPreviewModal = ctx?.openPreviewModal;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("Bakery");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (bookedTheme) {
      setBusinessType(categoryToLabel[bookedTheme.template.category]);
      setSubmitted(false);
    } else if (preferredBusinessType) {
      setBusinessType(categoryToLabel[preferredBusinessType]);
    }
  }, [bookedTheme, preferredBusinessType]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      await apiRequest("/api/public/leads", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          businessName: businessName.trim(),
          businessTypeKey: businessType.toLowerCase(),
          selectedThemeKey: bookedTheme
            ? `${bookedTheme.template.category}/${bookedTheme.template.slug}`
            : null,
          selectedPlanTier: bookedPlan?.name.toLowerCase() ?? null,
        }),
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not submit your request. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setSubmitted(false);
    setName("");
    setPhone("");
    setBusinessName("");
  }

  if (submitted) {
    return (
      <div
        className="flex min-h-[260px] flex-col items-center justify-center py-6 text-center"
        role="status"
      >
        <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#ecfdf3] text-[#067647]">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>

        <h3 className="mb-2 text-[17px] font-semibold text-[#111827]">
          Callback request received
        </h3>
        <p className="mb-5 max-w-[360px] text-[13.5px] leading-[1.6] text-[#525866]">
          Thanks,{" "}
          <span className="font-medium text-[#111827]">{name.trim()}</span>.
          We&apos;ll call{" "}
          <span className="font-medium text-[#111827]">{phone.trim()}</span>{" "}
          about your {businessType.toLowerCase()} website
          {businessName.trim() ? ` for ${businessName.trim()}` : ""}
          {bookedTheme ? ` (${bookedTheme.template.name} theme)` : ""}
          {bookedPlan ? ` on the ${bookedPlan.name} plan` : ""}.
        </p>

        <button
          type="button"
          onClick={handleReset}
          className="h-9 cursor-pointer rounded-md border border-[#d1d5db] bg-white px-4 text-[13px] font-medium text-[#111827] hover:bg-[#f9fafb]"
        >
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      {(bookedTheme || bookedPlan) && (
        <div className="flex flex-col gap-2">
          {bookedTheme && (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#e5e7eb] bg-[#f8f9fb] px-3.5 py-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                  style={{ backgroundColor: bookedTheme.template.colors.accent }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#6b7280]">
                    Selected theme
                  </p>
                  <p className="truncate text-[13px] font-medium text-[#111827]">
                    {bookedTheme.template.name} · {bookedTheme.businessTypeLabel}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => openPreviewModal?.(bookedTheme)}
                  className="cursor-pointer text-[12px] font-medium text-[#525866] underline underline-offset-2 hover:text-[#111827]"
                >
                  View
                </button>
                <button
                  type="button"
                  onClick={() => clearBookedTheme?.()}
                  aria-label="Clear selected theme"
                  className="cursor-pointer rounded p-0.5 text-[#6b7280] hover:bg-[#e5e7eb] hover:text-[#111827]"
                >
                  ×
                </button>
              </div>
            </div>
          )}

          {bookedPlan && (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#e5e7eb] bg-[#f8f9fb] px-3.5 py-2">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[#6b7280]">
                  Interested plan
                </p>
                <p className="truncate text-[13px] font-medium text-[#111827]">
                  {bookedPlan.name} plan
                </p>
              </div>
              <button
                type="button"
                onClick={() => clearBookedPlan?.()}
                aria-label="Clear selected plan"
                className="cursor-pointer rounded p-0.5 text-[#6b7280] hover:bg-[#e5e7eb] hover:text-[#111827]"
              >
                ×
              </button>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="demo-name"
            className="text-[12.5px] font-medium text-[#374151]"
          >
            Your name <span className="text-[#d92d20]">*</span>
          </label>
          <input
            id="demo-name"
            name="name"
            type="text"
            placeholder="e.g. Arun Kumar"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="h-9.5 w-full rounded-md border border-[#d1d5db] bg-white px-3 text-[13.5px] text-[#111827] placeholder-[#9ca3af] outline-none transition-colors focus:border-[#111827] focus:ring-2 focus:ring-[#111827]/10"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="demo-phone"
            className="text-[12.5px] font-medium text-[#374151]"
          >
            Phone / WhatsApp <span className="text-[#d92d20]">*</span>
          </label>
          <input
            id="demo-phone"
            name="phone"
            type="tel"
            placeholder="+91 98765 43210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
            className="h-9.5 w-full rounded-md border border-[#d1d5db] bg-white px-3 text-[13.5px] text-[#111827] placeholder-[#9ca3af] outline-none transition-colors focus:border-[#111827] focus:ring-2 focus:ring-[#111827]/10"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="demo-business-name"
            className="text-[12.5px] font-medium text-[#374151]"
          >
            Business name{" "}
            <span className="font-normal text-[#868c98]">(optional)</span>
          </label>
          <input
            id="demo-business-name"
            name="businessName"
            type="text"
            placeholder="e.g. HK Bakery"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            className="h-9.5 w-full rounded-md border border-[#d1d5db] bg-white px-3 text-[13.5px] text-[#111827] placeholder-[#9ca3af] outline-none transition-colors focus:border-[#111827] focus:ring-2 focus:ring-[#111827]/10"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="demo-type"
            className="text-[12.5px] font-medium text-[#374151]"
          >
            Business type
          </label>
          <select
            id="demo-type"
            name="businessType"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
            className="h-9.5 w-full rounded-md border border-[#d1d5db] bg-white px-3 text-[13.5px] text-[#111827] outline-none transition-colors focus:border-[#111827] focus:ring-2 focus:ring-[#111827]/10"
          >
            <option value="Bakery">Bakery</option>
            <option value="Gym">Gym</option>
            <option value="Salon">Salon</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-[12.5px] text-[#b91c1c]"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="mt-1 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-md bg-[#111827] px-5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#1f2937] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Submitting…" : "Request a callback"}
      </button>

      <p className="text-center text-[12px] text-[#6b7280]">
        We only use your phone number to follow up on this request.
      </p>
    </form>
  );
}

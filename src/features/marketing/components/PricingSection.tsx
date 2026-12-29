"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import type { BillingCycle } from "@/types/marketing";
import { pricingPlans } from "../data/landing-content";
import { useDemoSelection } from "./DemoSelectionContext";

export function PricingSection() {
  const ctx = useDemoSelection();
  const selectPlanForBooking = ctx?.selectPlanForBooking;
  const [billing, setBilling] = useState<BillingCycle>("monthly");

  return (
    <section
      id="plans"
      className="scroll-mt-20 border-y border-[#eceef2] bg-[#fafafa] py-16 sm:py-24"
    >
      <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
        <div className="mb-11 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-[13px] font-medium text-[#6b7280]">Plans</p>
            <h2 className="mb-2 text-[clamp(1.7rem,3vw,2.15rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-[#111827]">
              Simple plans, direct billing
            </h2>
            <p className="max-w-[500px] text-[15px] leading-[1.6] text-[#525866]">
              Pay monthly or yearly directly to us. No commission on enquiries
              or orders.
            </p>
          </div>

          <div
            className="inline-flex w-fit items-center rounded-lg border border-[#e5e7eb] bg-white p-1"
            role="group"
            aria-label="Billing cycle"
          >
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              aria-pressed={billing === "monthly"}
              className={cn(
                "cursor-pointer rounded-md px-3.5 py-1.5 text-[13px] font-medium transition-colors",
                billing === "monthly"
                  ? "bg-[#111827] text-white"
                  : "text-[#525866] hover:text-[#111827]"
              )}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling("yearly")}
              aria-pressed={billing === "yearly"}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3.5 py-1.5 text-[13px] font-medium transition-colors",
                billing === "yearly"
                  ? "bg-[#111827] text-white"
                  : "text-[#525866] hover:text-[#111827]"
              )}
            >
              Yearly
              <span
                className={cn(
                  "rounded px-1.5 py-[1px] text-[10.5px] font-medium",
                  billing === "yearly"
                    ? "bg-white/20 text-white"
                    : "bg-[#f3f4f6] text-[#374151]"
                )}
              >
                Save
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-3">
          {pricingPlans.map((plan) => {
            const price =
              billing === "monthly" ? plan.monthlyPrice : plan.yearlyPrice;
            const note =
              billing === "monthly" ? plan.monthlyNote : plan.yearlyNote;

            return (
              <article
                key={plan.id}
                className={cn(
                  "flex flex-col rounded-xl bg-white p-7",
                  plan.featured
                    ? "border-[1.5px] border-[#111827] shadow-[0_14px_36px_-18px_rgba(17,24,39,0.18)]"
                    : "border border-[#e5e7eb]"
                )}
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="text-[16px] font-semibold text-[#111827]">
                    {plan.name}
                  </h3>
                  {plan.badge && (
                    <span className="rounded bg-[#111827] px-2 py-[2px] text-[11px] font-medium text-white">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <p className="mb-6 min-h-[42px] text-[13.5px] leading-[1.55] text-[#525866]">
                  {plan.tagline}
                </p>

                <div className="mb-1 flex flex-wrap items-baseline gap-1.5">
                  <span className="text-[28px] font-semibold leading-none tracking-[-0.03em] text-[#111827]">
                    {price}
                  </span>
                  <span className="text-[13px] text-[#6b7280]">
                    / {billing === "monthly" ? "month" : "year"}
                  </span>
                </div>

                <p className="mb-6 text-[12.5px] text-[#6b7280]">{note}</p>

                <button
                  type="button"
                  onClick={() => selectPlanForBooking?.(plan)}
                  className={cn(
                    "mb-7 inline-flex h-9.5 w-full cursor-pointer items-center justify-center rounded-md px-4 text-[13.5px] font-medium transition-colors",
                    plan.featured
                      ? "bg-[#111827] text-white hover:bg-[#1f2937]"
                      : "border border-[#d1d5db] bg-white text-[#111827] hover:bg-[#f9fafb]"
                  )}
                >
                  {plan.ctaLabel}
                </button>

                <ul className="flex flex-1 flex-col gap-2.5 border-t border-[#f1f3f5] pt-5">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-[13.5px] leading-[1.45] text-[#374151]"
                    >
                      <svg
                        className="mt-[3px] h-4 w-4 shrink-0 text-[#111827]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        <p className="mt-7 text-center text-[12.5px] text-[#6b7280]">
          Request a demo to receive pricing matched to your business type and
          billing cycle.
        </p>
      </div>
    </section>
  );
}

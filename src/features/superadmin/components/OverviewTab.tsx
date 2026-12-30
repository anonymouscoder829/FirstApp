"use client";

import { useMemo, useState } from "react";
import { categoryLabels, categoryOrder } from "@/templates";
import { useSuperadmin } from "../context/SuperadminContext";
import {
  formatInr,
  formatRelativeTime,
  formatShortDate,
  getDaysRemaining,
} from "../lib/format";
import type { SuperadminTab, TenantRecord } from "../types";
import { MarkPaidModal } from "./MarkPaidModal";
import { PlanTierBadge, TenantStatusBadge } from "./StatusBadge";

interface OverviewTabProps {
  onNavigateTab: (tab: SuperadminTab) => void;
}

export function OverviewTab({ onNavigateTab }: OverviewTabProps) {
  const { state } = useSuperadmin();
  const [payingTenant, setPayingTenant] = useState<TenantRecord | null>(null);

  const summary = useMemo(() => {
    const realTenants = state.tenants.filter((t) => !t.isDemo);
    const active = realTenants.filter((t) => t.status === "active").length;
    const trial = realTenants.filter((t) => t.status === "trial").length;
    const suspended = realTenants.filter((t) => t.status === "inactive").length;
    const totalRevenue = state.payments.reduce((sum, p) => sum + p.amount, 0);
    const expiringSoon = realTenants
      .filter((t) => getDaysRemaining(t.billing.subscriptionEndsOn) <= 7)
      .sort(
        (a, b) =>
          getDaysRemaining(a.billing.subscriptionEndsOn) -
          getDaysRemaining(b.billing.subscriptionEndsOn)
      );
    const overdueCount = expiringSoon.filter(
      (t) => getDaysRemaining(t.billing.subscriptionEndsOn) < 0
    ).length;
    const newLeadsCount = state.leads.filter((l) => l.status === "new").length;

    return {
      realTenants,
      active,
      trial,
      suspended,
      totalRevenue,
      expiringSoon,
      overdueCount,
      newLeadsCount,
    };
  }, [state.tenants, state.payments, state.leads]);

  return (
    <div className="flex flex-col gap-6">
      {summary.newLeadsCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-5 py-3 text-[13px] text-[#1e3a8a]">
          <p className="font-medium">
            {summary.newLeadsCount} new demo{" "}
            {summary.newLeadsCount === 1 ? "request" : "requests"} waiting for
            a callback.
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab("leads")}
            className="cursor-pointer font-semibold text-[#1d4ed8] hover:underline"
          >
            Review leads →
          </button>
        </div>
      )}
      {/* Unified hairline-divided metric strip (reduces card clutter) */}
      <div className="grid grid-cols-2 divide-x divide-y divide-[#eceef2] overflow-hidden rounded-xl border border-[#e6e8ec] bg-white lg:grid-cols-4 lg:divide-y-0">
        <div className="px-5 py-4">
          <p className="text-[12px] font-medium text-[#6b7280]">
            Active tenants
          </p>
          <p className="mt-1.5 text-[26px] font-semibold leading-none tabular-nums tracking-[-0.025em] text-[#111827]">
            {summary.active}
          </p>
          <p className="mt-1.5 text-[12px] text-[#868c98]">
            of {summary.realTenants.length} client sites · {summary.suspended}{" "}
            suspended
          </p>
        </div>

        <div className="px-5 py-4">
          <p className="text-[12px] font-medium text-[#6b7280]">In trial</p>
          <p className="mt-1.5 text-[26px] font-semibold leading-none tabular-nums tracking-[-0.025em] text-[#111827]">
            {summary.trial}
          </p>
          <p className="mt-1.5 text-[12px] text-[#868c98]">
            Active evaluation accounts
          </p>
        </div>

        <div className="px-5 py-4">
          <p className="text-[12px] font-medium text-[#6b7280]">
            Expiring within 7 days
          </p>
          <p className="mt-1.5 text-[26px] font-semibold leading-none tabular-nums tracking-[-0.025em] text-[#111827]">
            {summary.expiringSoon.length}
          </p>
          <p className="mt-1.5 text-[12px] text-[#868c98]">
            {summary.overdueCount > 0
              ? `${summary.overdueCount} overdue renewal`
              : "No overdue renewals"}
          </p>
        </div>

        <div className="px-5 py-4">
          <p className="text-[12px] font-medium text-[#6b7280]">
            Recorded revenue
          </p>
          <p className="mt-1.5 text-[26px] font-semibold leading-none tabular-nums tracking-[-0.025em] text-[#111827]">
            {formatInr(summary.totalRevenue)}
          </p>
          <p className="mt-1.5 text-[12px] text-[#868c98]">
            {state.payments.length} manual entries
          </p>
        </div>
      </div>

      {/* Renewals queue + Business Type split */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_0.6fr]">
        <section className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
          <div className="flex items-center justify-between border-b border-[#eceef2] px-5 py-3.5">
            <h2 className="text-[14px] font-semibold text-[#111827]">
              Upcoming &amp; overdue renewals
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab("billing")}
              className="cursor-pointer text-[12.5px] font-medium text-[#525866] hover:text-[#111827]"
            >
              View billing →
            </button>
          </div>

          {summary.expiringSoon.length === 0 ? (
            <p className="px-5 py-10 text-center text-[13px] text-[#6b7280]">
              All subscriptions are healthy for the next 7 days.
            </p>
          ) : (
            <ul className="divide-y divide-[#f1f3f5]">
              {summary.expiringSoon.map((tenant) => {
                const daysLeft = getDaysRemaining(
                  tenant.billing.subscriptionEndsOn
                );
                return (
                  <li
                    key={tenant.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-[#fafafa]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <span className="truncate text-[13.5px] font-medium text-[#111827]">
                          {tenant.businessName}
                        </span>
                        <PlanTierBadge tier={tenant.planTier} />
                      </div>
                      <p className="mt-0.5 text-[12px] text-[#6b7280]">
                        <span className="font-mono text-[11.5px]">
                          {tenant.subdomain}.elite.com
                        </span>
                        {" · "}
                        {formatShortDate(tenant.billing.subscriptionEndsOn)}
                        {" · "}
                        <span
                          className={
                            daysLeft < 0
                              ? "font-medium text-[#b42318]"
                              : "font-medium text-[#92400e]"
                          }
                        >
                          {daysLeft < 0
                            ? `${Math.abs(daysLeft)}d overdue`
                            : `${daysLeft}d left`}
                        </span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <TenantStatusBadge status={tenant.status} />
                      <button
                        type="button"
                        onClick={() => setPayingTenant(tenant)}
                        className="cursor-pointer rounded-md border border-[#d1d5db] bg-white px-2.5 py-1 text-[12px] font-medium text-[#111827] transition-colors hover:bg-[#f3f4f6]"
                      >
                        Mark paid
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-[#e6e8ec] bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-[#111827]">
              Business types
            </h2>
            <span className="text-[12px] text-[#868c98]">
              {summary.realTenants.length} total
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {categoryOrder.map((category) => {
              const count = summary.realTenants.filter(
                (t) => t.businessType === category
              ).length;
              const pct =
                summary.realTenants.length > 0
                  ? Math.round((count / summary.realTenants.length) * 100)
                  : 0;
              return (
                <div key={category}>
                  <div className="mb-1.5 flex items-center justify-between text-[13px]">
                    <span className="font-medium text-[#374151]">
                      {categoryLabels[category]}
                    </span>
                    <span className="tabular-nums text-[#6b7280]">
                      {count} <span className="text-[#9ca3af]">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f1f3f5]">
                    <div
                      className="h-full rounded-full bg-[#18181b]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 border-t border-[#f1f3f5] pt-4 text-[12px] text-[#6b7280]">
            System demo accounts (3) are excluded from client metrics.
          </div>
        </section>
      </div>

      {/* Recent activity */}
      <section className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
        <div className="flex items-center justify-between border-b border-[#eceef2] px-5 py-3.5">
          <h2 className="text-[14px] font-semibold text-[#111827]">
            Recent activity
          </h2>
          <button
            type="button"
            onClick={() => onNavigateTab("audit")}
            className="cursor-pointer text-[12.5px] font-medium text-[#525866] hover:text-[#111827]"
          >
            Full audit log →
          </button>
        </div>

        <ul className="divide-y divide-[#f1f3f5]">
          {state.auditLog.slice(0, 5).map((entry) => (
            <li
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-[13px]"
            >
              <div className="min-w-0">
                <span className="font-medium text-[#111827]">
                  {entry.action}
                </span>
                <span className="text-[#6b7280]">
                  {" — "}
                  {entry.tenantLabel}
                </span>
                <span className="hidden text-[#9ca3af] sm:inline">
                  {" · "}
                  {entry.actorName}
                </span>
              </div>
              <span className="shrink-0 text-[12px] tabular-nums text-[#868c98]">
                {formatRelativeTime(entry.timestamp)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {payingTenant && (
        <MarkPaidModal
          tenant={payingTenant}
          onClose={() => setPayingTenant(null)}
        />
      )}
    </div>
  );
}

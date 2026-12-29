"use client";

import { useMemo, useState } from "react";
import { useSuperadmin } from "../context/SuperadminContext";
import { formatInr, formatShortDate, getDaysRemaining } from "../lib/format";
import type { TenantRecord } from "../types";
import { MarkPaidModal } from "./MarkPaidModal";
import { PlanTierBadge, TenantStatusBadge } from "./StatusBadge";

export function BillingTab() {
  const { state } = useSuperadmin();
  const [payingTenant, setPayingTenant] = useState<TenantRecord | null>(null);

  const summary = useMemo(() => {
    const realTenants = state.tenants.filter((t) => !t.isDemo);
    const renewalsQueue = [...realTenants].sort(
      (a, b) =>
        getDaysRemaining(a.billing.subscriptionEndsOn) -
        getDaysRemaining(b.billing.subscriptionEndsOn)
    );
    const totalRecorded = state.payments.reduce((sum, p) => sum + p.amount, 0);
    const dueSoon = realTenants.filter((t) => {
      const d = getDaysRemaining(t.billing.subscriptionEndsOn);
      return d >= 0 && d <= 7;
    }).length;
    const overdue = realTenants.filter(
      (t) => getDaysRemaining(t.billing.subscriptionEndsOn) < 0
    ).length;

    return { renewalsQueue, totalRecorded, dueSoon, overdue };
  }, [state.tenants, state.payments]);

  return (
    <div className="flex flex-col gap-6">
      {/* Unified summary bar */}
      <div className="grid grid-cols-1 divide-y divide-[#eceef2] overflow-hidden rounded-xl border border-[#e6e8ec] bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="px-5 py-4">
          <p className="text-[12px] font-medium text-[#6b7280]">
            Recorded payments
          </p>
          <p className="mt-1.5 text-[24px] font-semibold leading-none tabular-nums tracking-[-0.02em] text-[#111827]">
            {formatInr(summary.totalRecorded)}
          </p>
          <p className="mt-1.5 text-[12px] text-[#868c98]">
            {state.payments.length} manual records
          </p>
        </div>

        <div className="px-5 py-4">
          <p className="text-[12px] font-medium text-[#6b7280]">
            Due within 7 days
          </p>
          <p className="mt-1.5 text-[24px] font-semibold leading-none tabular-nums tracking-[-0.02em] text-[#111827]">
            {summary.dueSoon}
          </p>
          <p className="mt-1.5 text-[12px] text-[#868c98]">
            Follow up directly for renewal
          </p>
        </div>

        <div className="px-5 py-4">
          <p className="text-[12px] font-medium text-[#6b7280]">Overdue</p>
          <p className="mt-1.5 text-[24px] font-semibold leading-none tabular-nums tracking-[-0.02em] text-[#b42318]">
            {summary.overdue}
          </p>
          <p className="mt-1.5 text-[12px] text-[#868c98]">
            Manual suspension applies
          </p>
        </div>
      </div>

      {/* Renewals queue */}
      <section className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
        <div className="border-b border-[#eceef2] px-5 py-3.5">
          <h2 className="text-[14px] font-semibold text-[#111827]">
            Renewals queue
          </h2>
          <p className="mt-0.5 text-[12px] text-[#6b7280]">
            Fees are collected directly — record payments here to extend expiry
            dates.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#eceef2] bg-[#fafbfc] text-[11.5px] font-medium text-[#6b7280]">
                <th className="py-2.5 pl-5 pr-4 font-medium">Tenant</th>
                <th className="px-4 py-2.5 font-medium">Plan</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Expiry</th>
                <th className="px-4 py-2.5 font-medium">Last payment</th>
                <th className="py-2.5 pl-4 pr-5 text-right font-medium">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f3f5] text-[13px]">
              {summary.renewalsQueue.map((tenant) => {
                const daysLeft = getDaysRemaining(
                  tenant.billing.subscriptionEndsOn
                );
                return (
                  <tr
                    key={tenant.id}
                    className="transition-colors hover:bg-[#f9fafb]"
                  >
                    <td className="py-3 pl-5 pr-4">
                      <p className="font-medium text-[#111827]">
                        {tenant.businessName}
                      </p>
                      <p className="font-mono text-[11.5px] text-[#6b7280]">
                        {tenant.subdomain}.elite.com
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <PlanTierBadge tier={tenant.planTier} />
                    </td>
                    <td className="px-4 py-3">
                      <TenantStatusBadge status={tenant.status} />
                    </td>
                    <td className="px-4 py-3 tabular-nums">
                      <p className="text-[#111827]">
                        {formatShortDate(tenant.billing.subscriptionEndsOn)}
                      </p>
                      <p
                        className={`text-[11.5px] ${
                          daysLeft < 0
                            ? "font-medium text-[#b42318]"
                            : daysLeft <= 7
                              ? "font-medium text-[#92400e]"
                              : "text-[#868c98]"
                        }`}
                      >
                        {daysLeft < 0
                          ? `${Math.abs(daysLeft)}d overdue`
                          : `${daysLeft}d left`}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[12.5px] text-[#525866]">
                      {tenant.billing.lastAmount ? (
                        <>
                          <span className="font-medium tabular-nums text-[#111827]">
                            {formatInr(tenant.billing.lastAmount)}
                          </span>{" "}
                          · {tenant.billing.paymentMode}
                          <p className="text-[11.5px] text-[#868c98]">
                            {formatShortDate(tenant.billing.lastPaymentDate)}
                          </p>
                        </>
                      ) : (
                        <span className="text-[#868c98]">—</span>
                      )}
                    </td>
                    <td className="py-3 pl-4 pr-5 text-right">
                      <button
                        type="button"
                        onClick={() => setPayingTenant(tenant)}
                        className="cursor-pointer rounded-md border border-[#d1d5db] bg-white px-2.5 py-1 text-[12px] font-medium text-[#111827] hover:bg-[#f3f4f6]"
                      >
                        Record payment
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Payment ledger */}
      <section className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
        <div className="border-b border-[#eceef2] px-5 py-3.5">
          <h2 className="text-[14px] font-semibold text-[#111827]">
            Payment ledger
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#eceef2] bg-[#fafbfc] text-[11.5px] font-medium text-[#6b7280]">
                <th className="py-2.5 pl-5 pr-4 font-medium">Date</th>
                <th className="px-4 py-2.5 font-medium">Tenant</th>
                <th className="px-4 py-2.5 font-medium">Amount</th>
                <th className="px-4 py-2.5 font-medium">Mode</th>
                <th className="px-4 py-2.5 font-medium">Period</th>
                <th className="px-4 py-2.5 font-medium">Recorded by</th>
                <th className="py-2.5 pl-4 pr-5 font-medium">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f3f5] text-[13px]">
              {state.payments.map((payment) => (
                <tr key={payment.id} className="hover:bg-[#f9fafb]">
                  <td className="py-3 pl-5 pr-4 tabular-nums text-[#525866]">
                    {formatShortDate(payment.paidAt)}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#111827]">
                    {payment.businessName}
                  </td>
                  <td className="px-4 py-3 font-medium tabular-nums text-[#111827]">
                    {formatInr(payment.amount)}
                  </td>
                  <td className="px-4 py-3 text-[#374151]">{payment.mode}</td>
                  <td className="px-4 py-3 text-[#374151]">
                    {payment.periodLabel}
                  </td>
                  <td className="px-4 py-3 text-[#6b7280]">
                    {payment.recordedBy}
                  </td>
                  <td className="py-3 pl-4 pr-5 text-[12px] text-[#6b7280]">
                    {payment.notes || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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

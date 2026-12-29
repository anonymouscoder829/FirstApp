"use client";

import { useTenantAdmin } from "../context/TenantAdminContext";
import { AdminCard, SectionHeader } from "./ui";

const PLAN_FEATURES = [
  { label: "Subdomain website & admin panel", minTier: "normal" },
  { label: "Photos, YouTube videos & enquiry inbox", minTier: "normal" },
  { label: "Contact, hours & WhatsApp chat button", minTier: "normal" },
  { label: "Google reviews integration", minTier: "pro" },
  { label: "WhatsApp status banner generator", minTier: "pro" },
  { label: "Multiple branch locations", minTier: "pro" },
  { label: "Connect your own custom domain", minTier: "super" },
  { label: 'Remove "Powered by Elite" footer link', minTier: "super" },
  { label: "Priority onboarding & support", minTier: "super" },
] as const;

const RANK = { normal: 1, pro: 2, super: 3 } as const;

export function PlanBillingTab() {
  const { workspace } = useTenantAdmin();
  if (!workspace) return null;

  const currentRank = RANK[workspace.planTier];

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Plan & Billing"
        subtitle="Subscription fees are billed directly. Contact us anytime to upgrade or renew."
      />

      <AdminCard className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold"
              style={{
                backgroundColor: "var(--adm-ok-bg)",
                color: "var(--adm-ok-text)",
              }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {workspace.status === "active" ? "Active plan" : "Trial"}
            </span>
            <h2 className="mt-2.5 text-[28px] font-bold capitalize text-[var(--adm-text)] [font-family:var(--adm-heading-font)]">
              {workspace.planTier} Plan
            </h2>
            <p className="mt-1 text-[13.5px] text-[var(--adm-muted)]">
              Valid until{" "}
              <strong className="text-[var(--adm-text)]">
                {workspace.expiresOn}
              </strong>
            </p>
          </div>

          <div className="rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-4 py-3 text-[12.5px]">
            <p className="text-[var(--adm-muted)]">Last recorded payment</p>
            <p className="mt-0.5 font-semibold text-[var(--adm-text)]">
              {workspace.lastPaymentLabel}
            </p>
          </div>
        </div>
      </AdminCard>

      <AdminCard className="overflow-hidden">
        <div className="border-b border-[var(--adm-border)] px-5 py-3.5">
          <h3 className="text-[15px] font-bold text-[var(--adm-text)] [font-family:var(--adm-heading-font)]">
            Features included in your plan
          </h3>
        </div>
        <ul className="divide-y divide-[var(--adm-border)]">
          {PLAN_FEATURES.map((feat) => {
            const included = currentRank >= RANK[feat.minTier];
            return (
              <li
                key={feat.label}
                className="flex items-center justify-between gap-3 px-5 py-3.5 text-[13.5px]"
              >
                <span
                  className={
                    included
                      ? "font-medium text-[var(--adm-text)]"
                      : "text-[var(--adm-muted)]"
                  }
                >
                  {feat.label}
                </span>
                <span
                  className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={
                    included
                      ? {
                          backgroundColor: "var(--adm-ok-bg)",
                          color: "var(--adm-ok-text)",
                        }
                      : {
                          backgroundColor: "var(--adm-surface-alt)",
                          color: "var(--adm-muted)",
                        }
                  }
                >
                  {included
                    ? "Included"
                    : `Upgrade to ${feat.minTier.charAt(0).toUpperCase()}${feat.minTier.slice(1)}`}
                </span>
              </li>
            );
          })}
        </ul>
      </AdminCard>
    </div>
  );
}

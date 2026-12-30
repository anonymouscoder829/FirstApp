"use client";

import { useTenantAdmin } from "../context/TenantAdminContext";
import { AdminCard, SectionHeader, StatusPill } from "./ui";

const FEATURE_LABELS: Array<{ key: string; label: string }> = [
  { key: "enquiry_inbox", label: "Customer enquiry & order inbox" },
  { key: "google_reviews", label: "Google reviews integration" },
  { key: "whatsapp_share", label: "WhatsApp status banner generator" },
  { key: "extra_branches", label: "Multiple branch locations" },
  { key: "custom_domain", label: "Connect your own custom domain" },
  { key: "remove_branding", label: 'Remove "Powered by Elite" footer link' },
  { key: "priority_support", label: "Priority onboarding & support" },
];

export function PlanBillingTab() {
  const { workspace, hasFeature } = useTenantAdmin();
  if (!workspace) return null;

  const usedMb = Number((workspace.storageUsedBytes / (1024 * 1024)).toFixed(1));
  const limitMb = Math.max(1, workspace.storageLimitMb || 250);
  const storagePct = Math.min(100, Math.round((usedMb / limitMb) * 100));

  const tone =
    workspace.status === "inactive"
      ? "danger"
      : workspace.status === "trial"
        ? "warn"
        : "ok";
  const label =
    workspace.status === "inactive"
      ? "Suspended"
      : workspace.status === "trial"
        ? "Trial"
        : "Active";

  return (
    <div className="flex flex-col gap-5">
      <SectionHeader
        title="Plan & Billing"
        subtitle="Subscription fees are collected directly. Reach out anytime to upgrade or renew."
      />

      <AdminCard className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <StatusPill tone={tone}>{label}</StatusPill>
            <h2 className="mt-2 text-[24px] font-semibold capitalize tracking-[-0.02em] text-[var(--adm-text)]">
              {workspace.planTier} Plan
            </h2>
            <p className="mt-0.5 text-[13px] text-[var(--adm-muted)]">
              Valid until{" "}
              <strong className="tabular-nums text-[var(--adm-text)]">
                {workspace.expiresOn || "—"}
              </strong>
            </p>
          </div>

          <div className="rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-4 py-3 text-[12.5px]">
            <p className="text-[var(--adm-muted)]">Last recorded payment</p>
            <p className="mt-0.5 font-semibold text-[var(--adm-text)]">
              {workspace.lastPaymentLabel || "No payment recorded yet"}
            </p>
          </div>
        </div>

        <div className="mt-5 border-t border-[var(--adm-border-subtle)] pt-4">
          <div className="flex items-center justify-between text-[12.5px]">
            <span className="font-medium text-[var(--adm-text)]">
              Media storage used
            </span>
            <span className="tabular-nums text-[var(--adm-muted)]">
              <strong className="text-[var(--adm-text)]">{usedMb} MB</strong> of {limitMb} MB ({storagePct}%)
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--adm-surface-alt)]">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${Math.max(storagePct, usedMb > 0 ? 2 : 0)}%`,
                backgroundColor:
                  storagePct >= 90 ? "#dc2626" : "var(--adm-accent)",
              }}
            />
          </div>
        </div>
      </AdminCard>

      <AdminCard className="overflow-hidden">
        <div className="border-b border-[var(--adm-border)] px-5 py-3">
          <h3 className="text-[13.5px] font-semibold text-[var(--adm-text)]">
            Included features
          </h3>
        </div>
        <ul className="divide-y divide-[var(--adm-border-subtle)] text-[13px]">
          <li className="flex items-center justify-between gap-3 px-5 py-3">
            <span className="font-medium text-[var(--adm-text)]">
              Subdomain website, photos, videos &amp; admin console
            </span>
            <StatusPill tone="ok">Included</StatusPill>
          </li>
          {FEATURE_LABELS.map((feat) => {
            const included = hasFeature(feat.key);
            return (
              <li
                key={feat.key}
                className="flex items-center justify-between gap-3 px-5 py-3"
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
                <StatusPill tone={included ? "ok" : "neutral"}>
                  {included ? "Active" : "Upgrade"}
                </StatusPill>
              </li>
            );
          })}
        </ul>
      </AdminCard>
    </div>
  );
}

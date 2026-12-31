"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { getThemePreviewPath } from "@/lib/preview";
import { categoryLabels, getTemplate } from "@/templates";
import { useSuperadmin } from "../context/SuperadminContext";
import {
  formatInr,
  formatRelativeTime,
  formatShortDate,
  getDaysRemaining,
} from "../lib/format";
import { PRIMARY_DOMAIN } from "../lib/subdomain";
import type { PlanTier, TenantRecord, TenantStatus } from "../types";
import { ConfirmActionModal } from "./ConfirmActionModal";
import { PlanTierBadge, RoleBadge, TenantStatusBadge } from "./StatusBadge";
import { UnsavedChangesBar, type PendingChangeItem } from "./UnsavedChangesBar";

type DrawerTab = "overview" | "billing" | "flags" | "support";

interface TenantDetailDrawerProps {
  tenant: TenantRecord;
  onClose: () => void;
  onOpenMarkPaid: (tenant: TenantRecord) => void;
}

function InlineCopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      window.prompt(`Copy ${label}:`, value);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${label}`}
      className="cursor-pointer rounded px-1.5 py-0.5 text-[11px] font-medium text-[#6b7280] transition-colors hover:bg-[#f3f4f6] hover:text-[#111827]"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export function TenantDetailDrawer({
  tenant,
  onClose,
  onOpenMarkPaid,
}: TenantDetailDrawerProps) {
  const {
    state,
    isSuperuser,
    saveTenantChanges,
    impersonateTenant,
  } = useSuperadmin();

  const [tab, setTab] = useState<DrawerTab>("overview");
  const [statusDraft, setStatusDraft] = useState<TenantStatus>(tenant.status);
  const [planDraft, setPlanDraft] = useState<PlanTier>(tenant.planTier);
  const [notesDraft, setNotesDraft] = useState(tenant.internalNotes);
  const [flaggedDraft, setFlaggedDraft] = useState(tenant.flaggedContent);
  const [overridesDraft, setOverridesDraft] = useState<
    Record<string, boolean | null>
  >({});
  const [saving, setSaving] = useState(false);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const [impersonateReason, setImpersonateReason] = useState("");

  useEffect(() => {
    setStatusDraft(tenant.status);
    setPlanDraft(tenant.planTier);
    setNotesDraft(tenant.internalNotes);
    setFlaggedDraft(tenant.flaggedContent);
    setOverridesDraft({});
  }, [
    tenant.id,
    tenant.status,
    tenant.planTier,
    tenant.internalNotes,
    tenant.flaggedContent,
    tenant.featureOverrides,
  ]);

  const pendingChanges = useMemo<PendingChangeItem[]>(() => {
    const items: PendingChangeItem[] = [];
    if (statusDraft !== tenant.status) {
      items.push({
        id: "status",
        label: "Site status",
        from: tenant.status,
        to: statusDraft,
      });
    }
    if (planDraft !== tenant.planTier) {
      items.push({
        id: "plan",
        label: "Plan tier",
        from: tenant.planTier,
        to: planDraft,
      });
    }
    if (notesDraft !== tenant.internalNotes) {
      items.push({
        id: "notes",
        label: "Internal notes",
        from: tenant.internalNotes ? "updated" : "empty",
        to: notesDraft ? "modified" : "cleared",
      });
    }
    if (flaggedDraft !== tenant.flaggedContent) {
      items.push({
        id: "flagged",
        label: "Content moderation",
        from: tenant.flaggedContent ? "Flagged" : "Clear",
        to: flaggedDraft ? "Flagged" : "Clear",
      });
    }
    for (const [fKey, nextVal] of Object.entries(overridesDraft)) {
      const had = fKey in tenant.featureOverrides;
      const savedVal: boolean | null = had
        ? Boolean(tenant.featureOverrides[fKey])
        : null;
      if (nextVal !== savedVal) {
        const fLabel =
          state.features.find((f) => f.key === fKey)?.label ?? fKey;
        items.push({
          id: `ov:${fKey}`,
          label: fLabel,
          from: savedVal === null ? "Default" : savedVal ? "On" : "Off",
          to: nextVal === null ? "Default" : nextVal ? "On" : "Off",
        });
      }
    }
    return items;
  }, [
    statusDraft,
    planDraft,
    notesDraft,
    flaggedDraft,
    overridesDraft,
    tenant,
    state.features,
  ]);

  const isDirty = pendingChanges.length > 0;
  const overviewDirty =
    statusDraft !== tenant.status ||
    planDraft !== tenant.planTier ||
    notesDraft !== tenant.internalNotes ||
    flaggedDraft !== tenant.flaggedContent;
  const flagsDirty = Object.keys(overridesDraft).some((fKey) => {
    const savedVal: boolean | null =
      fKey in tenant.featureOverrides
        ? Boolean(tenant.featureOverrides[fKey])
        : null;
    return overridesDraft[fKey] !== savedVal;
  });

  function discardAll() {
    setStatusDraft(tenant.status);
    setPlanDraft(tenant.planTier);
    setNotesDraft(tenant.internalNotes);
    setFlaggedDraft(tenant.flaggedContent);
    setOverridesDraft({});
  }

  function requestClose() {
    if (isDirty) {
      setConfirmDiscardOpen(true);
    } else {
      onClose();
    }
  }

  async function handleSaveAll() {
    if (!isDirty || saving) return;
    const patch: {
      status?: TenantStatus;
      planTier?: PlanTier;
      internalNotes?: string;
      flaggedContent?: boolean;
    } = {};
    if (statusDraft !== tenant.status) patch.status = statusDraft;
    if (planDraft !== tenant.planTier) patch.planTier = planDraft;
    if (notesDraft !== tenant.internalNotes) patch.internalNotes = notesDraft;
    if (flaggedDraft !== tenant.flaggedContent) {
      patch.flaggedContent = flaggedDraft;
    }
    const overrides = Object.entries(overridesDraft)
      .filter(([fKey, nextVal]) => {
        const savedVal: boolean | null =
          fKey in tenant.featureOverrides
            ? Boolean(tenant.featureOverrides[fKey])
            : null;
        return nextVal !== savedVal;
      })
      .map(([featureKey, enabled]) => ({ featureKey, enabled }));

    setSaving(true);
    try {
      const ok = await saveTenantChanges(
        tenant.id,
        patch,
        overrides,
        tenant.businessName
      );
      if (ok) {
        setOverridesDraft({});
      }
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    if (!isDirty) return;
    function onBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !confirmDiscardOpen) {
        if (isDirty) setConfirmDiscardOpen(true);
        else onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, isDirty, confirmDiscardOpen]);

  const template = getTemplate(tenant.businessType, tenant.themeSlug);
  const daysLeft = getDaysRemaining(tenant.billing.subscriptionEndsOn);
  const storagePct = Math.min(
    100,
    Math.round((tenant.usage.storageUsedMb / tenant.usage.storageLimitMb) * 100)
  );
  const previewHref = getThemePreviewPath(tenant.businessType, tenant.themeSlug);
  const tenantAdminHref = `/tenant-admin?${new URLSearchParams({
    tenant: tenant.subdomain,
    type: tenant.businessType,
    theme: tenant.themeSlug,
  }).toString()}`;
  const domainLabel = `${tenant.subdomain}.${PRIMARY_DOMAIN}`;
  const overrideCount = Object.keys(tenant.featureOverrides).length;

  const tenantPayments = useMemo(
    () => state.payments.filter((p) => p.tenantId === tenant.id),
    [state.payments, tenant.id]
  );

  const tenantAudit = useMemo(
    () => state.auditLog.filter((a) => a.tenantId === tenant.id),
    [state.auditLog, tenant.id]
  );

  async function handleImpersonate(fallbackUrl: string, defaultReason: string) {
    const auditedUrl = await impersonateTenant(
      tenant,
      impersonateReason.trim() || defaultReason
    );
    if (!auditedUrl) return;
    const isPreview = fallbackUrl.startsWith("/preview/");
    window.open(isPreview ? fallbackUrl : auditedUrl, "_blank", "noopener,noreferrer");
    setImpersonateReason("");
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[1px]"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${tenant.businessName} details`}
        className="flex h-full w-full max-w-[540px] flex-col border-l border-[#e5e7eb] bg-white shadow-[-16px_0_48px_rgba(0,0,0,0.12)]"
      >
        {/* Header with brand swatch avatar + identity */}
        <div className="px-6 pb-4 pt-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3.5">
              <span
                className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-black/10 text-[15px] font-semibold"
                style={{
                  backgroundColor: template?.colors.heroBg ?? "#111827",
                  color: template?.colors.heroText ?? "#ffffff",
                }}
                aria-hidden="true"
              >
                {tenant.businessName.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-[18px] font-semibold tracking-[-0.02em] text-[#111827]">
                    {tenant.businessName}
                  </h2>
                  {tenant.isDemo && (
                    <span className="rounded bg-[#f3f4f6] px-1.5 py-[1px] text-[10.5px] font-medium text-[#6b7280]">
                      Demo
                    </span>
                  )}
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[12.5px]">
                  <span className="font-mono text-[#6b7280]">{domainLabel}</span>
                  <InlineCopyButton value={`https://${domainLabel}`} label="website URL" />
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2.5">
                  <TenantStatusBadge status={tenant.status} />
                  <span className="text-[#d1d5db]">·</span>
                  <PlanTierBadge tier={tenant.planTier} />
                  <span className="text-[#d1d5db]">·</span>
                  <span className="text-[12px] text-[#6b7280]">
                    {categoryLabels[tenant.businessType]} ·{" "}
                    {template?.name ?? tenant.themeSlug}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={requestClose}
              aria-label="Close tenant drawer"
              className="cursor-pointer rounded-md p-1.5 text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>

          {/* Quick action bar (Fitts's Law — top jobs one click away) */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {!tenant.isDemo && (
              <button
                type="button"
                onClick={() => onOpenMarkPaid(tenant)}
                className="inline-flex h-8 cursor-pointer items-center rounded-md bg-[#111827] px-3 text-[12.5px] font-medium text-white transition-colors hover:bg-[#1f2937]"
              >
                Record payment
              </button>
            )}
            <a
              href={previewHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center rounded-md border border-[#d1d5db] bg-white px-3 text-[12.5px] font-medium text-[#111827] transition-colors hover:bg-[#f3f4f6]"
            >
              Preview site ↗
            </a>
            {isSuperuser && !tenant.isDemo && (
              <button
                type="button"
                onClick={() =>
                  setStatusDraft((prev) =>
                    prev === "inactive" ? "active" : "inactive"
                  )
                }
                className={cn(
                  "ml-auto inline-flex h-8 cursor-pointer items-center rounded-md border px-3 text-[12.5px] font-medium transition-colors",
                  statusDraft === "inactive"
                    ? "border-[#abefc6] bg-white text-[#067647] hover:bg-[#ecfdf3]"
                    : "border-[#e5e7eb] bg-white text-[#6b7280] hover:border-[#fecaca] hover:bg-[#fef2f2] hover:text-[#b42318]"
                )}
              >
                {statusDraft === "inactive" ? "Reactivate" : "Suspend"}
              </button>
            )}
          </div>
        </div>

        {/* Clean underline tabs */}
        <div
          className="flex gap-5 border-y border-[#eceef2] bg-[#fafbfc] px-6"
          role="tablist"
        >
          {(
            [
              { id: "overview", label: "Overview", dirty: overviewDirty },
              { id: "billing", label: "Billing", dirty: false },
              {
                id: "flags",
                label: "Features",
                count: overrideCount > 0 ? overrideCount : undefined,
                dirty: flagsDirty,
              },
              { id: "support", label: "Support", dirty: false },
            ] as Array<{ id: DrawerTab; label: string; count?: number; dirty: boolean }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                "-mb-px inline-flex cursor-pointer items-center gap-1.5 border-b-2 py-2.5 text-[13px] font-medium transition-colors",
                tab === item.id
                  ? "border-[#111827] text-[#111827]"
                  : "border-transparent text-[#6b7280] hover:text-[#111827]"
              )}
            >
              <span>{item.label}</span>
              {item.dirty && (
                <span
                  aria-label="Unsaved changes"
                  className="h-1.5 w-1.5 rounded-full bg-[#d97706]"
                />
              )}
              {item.count !== undefined && (
                <span className="rounded-full bg-[#e5e7eb] px-1.5 py-[1px] text-[10px] font-semibold tabular-nums text-[#374151]">
                  {item.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {tab === "overview" && (
            <div className="flex flex-col gap-6">
              {/* Usage metric strip */}
              <div className="grid grid-cols-3 divide-x divide-[#eceef2] rounded-lg border border-[#e6e8ec] bg-white">
                <div className="px-4 py-3">
                  <p className="text-[11.5px] text-[#6b7280]">Enquiries</p>
                  <p className="mt-1 text-[18px] font-semibold leading-none tabular-nums text-[#111827]">
                    {tenant.usage.enquiriesCount}
                  </p>
                </div>
                <div className="px-4 py-3">
                  <p className="text-[11.5px] text-[#6b7280]">Last login</p>
                  <p className="mt-1 text-[13.5px] font-medium text-[#111827]">
                    {formatRelativeTime(tenant.usage.lastLoginAt)}
                  </p>
                </div>
                <div className="px-4 py-3">
                  <p className="text-[11.5px] text-[#6b7280]">Storage</p>
                  <p className="mt-1 text-[13px] font-medium tabular-nums text-[#111827]">
                    {tenant.usage.storageUsedMb}{" "}
                    <span className="font-normal text-[#868c98]">
                      / {tenant.usage.storageLimitMb} MB
                    </span>
                  </p>
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[#eceef2]">
                    <div
                      className="h-full rounded-full bg-[#18181b]"
                      style={{ width: `${storagePct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Account details list */}
              <section>
                <h3 className="mb-2 text-[12px] font-semibold text-[#111827]">
                  Account details
                </h3>
                <dl className="divide-y divide-[#f1f3f5] rounded-lg border border-[#e6e8ec] text-[13px]">
                  <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <dt className="text-[#6b7280]">Owner</dt>
                    <dd className="font-medium text-[#111827]">
                      {tenant.ownerName}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <dt className="text-[#6b7280]">Admin email</dt>
                    <dd className="flex min-w-0 items-center gap-1.5">
                      <span className="truncate text-[#111827]">
                        {tenant.ownerEmail}
                      </span>
                      <InlineCopyButton
                        value={tenant.ownerEmail}
                        label="admin email"
                      />
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <dt className="text-[#6b7280]">Phone</dt>
                    <dd className="flex items-center gap-1.5">
                      <span className="tabular-nums text-[#111827]">
                        {tenant.ownerPhone}
                      </span>
                      <InlineCopyButton
                        value={tenant.ownerPhone}
                        label="phone number"
                      />
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                    <dt className="text-[#6b7280]">Created</dt>
                    <dd className="tabular-nums text-[#374151]">
                      {formatShortDate(tenant.createdAt)}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* Segmented Status & Plan controls */}
              <section className="flex flex-col gap-3.5">
                <h3 className="text-[12px] font-semibold text-[#111827]">
                  Access &amp; plan
                </h3>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11.5px] text-[#6b7280]">
                      Site status
                    </span>
                    {statusDraft !== tenant.status && (
                      <span className="rounded bg-[#fffbeb] px-1.5 py-[1px] text-[10px] font-semibold text-[#92400e]">
                        Pending
                      </span>
                    )}
                  </div>
                  <div
                    className={cn(
                      "grid grid-cols-3 gap-1 rounded-lg border p-1 transition-colors",
                      statusDraft !== tenant.status
                        ? "border-[#f59e0b]/60 bg-[#fffbeb]/60"
                        : "border-[#e5e7eb] bg-[#f8f9fb]"
                    )}
                  >
                    {(
                      [
                        { id: "trial", label: "Trial" },
                        { id: "active", label: "Active" },
                        { id: "inactive", label: "Suspended" },
                      ] as Array<{ id: TenantStatus; label: string }>
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={!isSuperuser || tenant.isDemo}
                        onClick={() => setStatusDraft(opt.id)}
                        className={cn(
                          "h-8 rounded-md text-[12.5px] font-medium transition-colors",
                          statusDraft === opt.id
                            ? "bg-white text-[#111827] shadow-xs"
                            : "text-[#6b7280] hover:text-[#111827]",
                          !isSuperuser || tenant.isDemo
                            ? "cursor-not-allowed opacity-60"
                            : "cursor-pointer"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11.5px] text-[#6b7280]">
                      Plan tier
                    </span>
                    {planDraft !== tenant.planTier && (
                      <span className="rounded bg-[#fffbeb] px-1.5 py-[1px] text-[10px] font-semibold text-[#92400e]">
                        Pending
                      </span>
                    )}
                  </div>
                  <div
                    className={cn(
                      "grid grid-cols-3 gap-1 rounded-lg border p-1 transition-colors",
                      planDraft !== tenant.planTier
                        ? "border-[#f59e0b]/60 bg-[#fffbeb]/60"
                        : "border-[#e5e7eb] bg-[#f8f9fb]"
                    )}
                  >
                    {(["normal", "pro", "super"] as PlanTier[]).map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        disabled={!isSuperuser || tenant.isDemo}
                        onClick={() => setPlanDraft(tier)}
                        className={cn(
                          "h-8 rounded-md text-[12.5px] font-medium capitalize transition-colors",
                          planDraft === tier
                            ? "bg-white text-[#111827] shadow-xs"
                            : "text-[#6b7280] hover:text-[#111827]",
                          !isSuperuser || tenant.isDemo
                            ? "cursor-not-allowed opacity-60"
                            : "cursor-pointer"
                        )}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>
                </div>

                {!isSuperuser && (
                  <p className="text-[12px] text-[#6b7280]">
                    Read-only for Support accounts.
                  </p>
                )}
              </section>

              {/* Internal Notes */}
              <section className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="drawer-notes"
                    className="text-[12px] font-semibold text-[#111827]"
                  >
                    Internal notes
                  </label>
                  {notesDraft !== tenant.internalNotes && (
                    <span className="rounded bg-[#fffbeb] px-1.5 py-[1px] text-[10px] font-semibold text-[#92400e]">
                      Pending
                    </span>
                  )}
                </div>
                <textarea
                  id="drawer-notes"
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Add onboarding context or follow-up notes…"
                  className={cn(
                    "rounded-lg border p-3 text-[13px] text-[#111827] placeholder-[#9ca3af] outline-none focus:border-[#111827]",
                    notesDraft !== tenant.internalNotes
                      ? "border-[#f59e0b]/60 bg-[#fffbeb]/40"
                      : "border-[#d1d5db]"
                  )}
                />
              </section>

              {/* Content moderation */}
              <section
                className={cn(
                  "flex items-center justify-between gap-3 rounded-lg border px-4 py-3 transition-colors",
                  flaggedDraft !== tenant.flaggedContent
                    ? "border-[#f59e0b]/60 bg-[#fffbeb]/60"
                    : "border-[#eceef2] bg-[#fafafa]"
                )}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-[13px] font-medium text-[#111827]">
                      Content moderation
                    </p>
                    {flaggedDraft !== tenant.flaggedContent && (
                      <span className="rounded bg-[#fef3c7] px-1.5 py-[1px] text-[10px] font-semibold text-[#92400e]">
                        Pending
                      </span>
                    )}
                  </div>
                  <p className="text-[12px] text-[#6b7280]">
                    {flaggedDraft
                      ? "Flagged for takedown review."
                      : "No issues reported."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setFlaggedDraft((prev) => !prev)}
                  className={cn(
                    "shrink-0 cursor-pointer rounded-md border px-2.5 py-1 text-[12px] font-medium transition-colors",
                    flaggedDraft
                      ? "border-[#abefc6] bg-white text-[#067647] hover:bg-[#ecfdf3]"
                      : "border-[#fecaca] bg-white text-[#b42318] hover:bg-[#fef2f2]"
                  )}
                >
                  {flaggedDraft ? "Clear flag" : "Flag content"}
                </button>
              </section>
            </div>
          )}

          {tab === "billing" && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center justify-between rounded-lg border border-[#e6e8ec] bg-[#fafbfc] px-4 py-4">
                <div>
                  <p className="text-[12px] text-[#6b7280]">
                    Subscription expiry
                  </p>
                  <p className="mt-0.5 text-[20px] font-semibold tabular-nums tracking-[-0.02em] text-[#111827]">
                    {formatShortDate(tenant.billing.subscriptionEndsOn)}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-md px-2.5 py-1 text-[12px] font-medium",
                    daysLeft < 0
                      ? "bg-[#fef2f2] text-[#b42318]"
                      : daysLeft <= 7
                        ? "bg-[#fffbeb] text-[#92400e]"
                        : "bg-[#ecfdf3] text-[#067647]"
                  )}
                >
                  {daysLeft < 0
                    ? `${Math.abs(daysLeft)}d overdue`
                    : `${daysLeft}d remaining`}
                </span>
              </div>

              <dl className="divide-y divide-[#f1f3f5] rounded-lg border border-[#e6e8ec] text-[13px]">
                <div className="flex justify-between px-4 py-2.5">
                  <dt className="text-[#6b7280]">Last payment</dt>
                  <dd className="font-medium text-[#111827]">
                    {formatShortDate(tenant.billing.lastPaymentDate)}
                  </dd>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <dt className="text-[#6b7280]">Amount</dt>
                  <dd className="font-medium tabular-nums text-[#111827]">
                    {formatInr(tenant.billing.lastAmount)}
                  </dd>
                </div>
                <div className="flex justify-between px-4 py-2.5">
                  <dt className="text-[#6b7280]">Mode</dt>
                  <dd className="font-medium text-[#111827]">
                    {tenant.billing.paymentMode ?? "—"}
                  </dd>
                </div>
                {tenant.billing.notes && (
                  <div className="px-4 py-2.5">
                    <dt className="mb-0.5 text-[11.5px] text-[#6b7280]">
                      Billing note
                    </dt>
                    <dd className="text-[#374151]">{tenant.billing.notes}</dd>
                  </div>
                )}
              </dl>

              {!tenant.isDemo && (
                <button
                  type="button"
                  onClick={() => onOpenMarkPaid(tenant)}
                  className="h-9 w-full cursor-pointer rounded-md bg-[#111827] px-4 text-[13px] font-medium text-white hover:bg-[#1f2937]"
                >
                  Record payment &amp; extend
                </button>
              )}

              {/* Tenant-scoped payment history */}
              <section>
                <h3 className="mb-2 text-[12px] font-semibold text-[#111827]">
                  Payment history
                </h3>
                {tenantPayments.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-[#e5e7eb] px-4 py-6 text-center text-[12.5px] text-[#6b7280]">
                    No payments recorded for this tenant yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#f1f3f5] rounded-lg border border-[#e6e8ec] text-[13px]">
                    {tenantPayments.map((payment) => (
                      <li
                        key={payment.id}
                        className="flex items-center justify-between gap-3 px-4 py-3"
                      >
                        <div>
                          <p className="font-medium text-[#111827]">
                            {formatInr(payment.amount)}{" "}
                            <span className="font-normal text-[#6b7280]">
                              · {payment.mode} · {payment.periodLabel}
                            </span>
                          </p>
                          <p className="text-[11.5px] text-[#868c98]">
                            {formatShortDate(payment.paidAt)}
                            {payment.notes ? ` · ${payment.notes}` : ""}
                          </p>
                        </div>
                        <span className="text-[11.5px] text-[#6b7280]">
                          {payment.recordedBy}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          )}

          {tab === "flags" && (
            <div className="flex flex-col gap-3">
              <p className="text-[12.5px] text-[#6b7280]">
                Overrides apply only to{" "}
                <span className="font-medium text-[#111827]">
                  {tenant.businessName}
                </span>
                . Choose Default to inherit{" "}
                <span className="capitalize font-medium text-[#111827]">
                  {tenant.planTier}
                </span>{" "}
                tier settings.
              </p>

              <div className="divide-y divide-[#f1f3f5] rounded-lg border border-[#e6e8ec]">
                {state.features.map((feature) => {
                  const tierDefault = Boolean(
                    state.tierFeatures[planDraft]?.[feature.key]
                  );
                  const savedVal: boolean | null =
                    feature.key in tenant.featureOverrides
                      ? Boolean(tenant.featureOverrides[feature.key])
                      : null;
                  const effectiveDraftVal =
                    feature.key in overridesDraft
                      ? overridesDraft[feature.key]
                      : savedVal;
                  const hasOverride = effectiveDraftVal !== null;
                  const rowChanged = effectiveDraftVal !== savedVal;
                  const currentValue = hasOverride
                    ? effectiveDraftVal
                      ? "on"
                      : "off"
                    : "default";

                  return (
                    <div
                      key={feature.key}
                      className={cn(
                        "flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors",
                        rowChanged && "bg-[#fffbeb]/60"
                      )}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-[13px] font-medium text-[#111827]">
                            {feature.label}
                          </p>
                          {rowChanged ? (
                            <span className="rounded bg-[#fef3c7] px-1.5 py-[1px] text-[10px] font-semibold text-[#92400e]">
                              Pending
                            </span>
                          ) : (
                            hasOverride && (
                              <span className="rounded bg-[#f3f4f6] px-1.5 py-[1px] text-[10px] font-medium text-[#374151]">
                                Override
                              </span>
                            )
                          )}
                        </div>
                        <p className="text-[11.5px] text-[#868c98]">
                          Tier default: {tierDefault ? "On" : "Off"}
                        </p>
                      </div>

                      <div className="inline-flex rounded-md border border-[#e5e7eb] bg-[#f8f9fb] p-0.5">
                        {(
                          [
                            { id: "default", label: "Default" },
                            { id: "on", label: "On" },
                            { id: "off", label: "Off" },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={!isSuperuser}
                            onClick={() => {
                              const nextVal =
                                opt.id === "default" ? null : opt.id === "on";
                              setOverridesDraft((prev) => {
                                const copy = { ...prev };
                                if (nextVal === savedVal) {
                                  delete copy[feature.key];
                                } else {
                                  copy[feature.key] = nextVal;
                                }
                                return copy;
                              });
                            }}
                            className={cn(
                              "rounded px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                              currentValue === opt.id
                                ? "bg-white text-[#111827] shadow-xs"
                                : "text-[#6b7280] hover:text-[#111827]",
                              !isSuperuser
                                ? "cursor-not-allowed opacity-60"
                                : "cursor-pointer"
                            )}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "support" && (
            <div className="flex flex-col gap-5">
              <div className="rounded-lg border border-[#e6e8ec] bg-[#fafbfc] p-4">
                <p className="mb-1 text-[13px] font-semibold text-[#111827]">
                  Log in as tenant
                </p>
                <p className="mb-3.5 text-[12.5px] leading-relaxed text-[#6b7280]">
                  Opens this tenant&apos;s preview in a new tab and records your
                  name, role, timestamp and reason in the Audit Log.
                </p>

                <div className="mb-3 flex flex-col gap-1.5">
                  <label
                    htmlFor="imp-reason"
                    className="text-[11.5px] font-medium text-[#374151]"
                  >
                    Reason{" "}
                    <span className="font-normal text-[#868c98]">
                      (optional)
                    </span>
                  </label>
                  <input
                    id="imp-reason"
                    type="text"
                    placeholder="e.g. Checking uploaded gallery images"
                    value={impersonateReason}
                    onChange={(e) => setImpersonateReason(e.target.value)}
                    className="h-9 rounded-md border border-[#d1d5db] bg-white px-3 text-[13px] outline-none focus:border-[#111827]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleImpersonate(
                        tenantAdminHref,
                        "Support impersonation: opened tenant admin panel."
                      )
                    }
                    className="h-9 w-full cursor-pointer rounded-md bg-[#111827] px-4 text-[13px] font-medium text-white hover:bg-[#1f2937]"
                  >
                    Open tenant admin ↗
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleImpersonate(
                        previewHref,
                        "Support impersonation: opened tenant website preview."
                      )
                    }
                    className="h-9 w-full cursor-pointer rounded-md border border-[#d1d5db] bg-white px-4 text-[13px] font-medium text-[#111827] hover:bg-[#f3f4f6]"
                  >
                    Open site preview ↗
                  </button>
                </div>
              </div>

              {/* Tenant-scoped audit trail */}
              <section>
                <h3 className="mb-2 text-[12px] font-semibold text-[#111827]">
                  Recent activity for this tenant
                </h3>
                {tenantAudit.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-[#e5e7eb] px-4 py-6 text-center text-[12.5px] text-[#6b7280]">
                    No recorded events for this tenant yet.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#f1f3f5] rounded-lg border border-[#e6e8ec] text-[12.5px]">
                    {tenantAudit.slice(0, 8).map((entry) => (
                      <li key={entry.id} className="px-4 py-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[#111827]">
                            {entry.action}
                          </span>
                          <span className="shrink-0 text-[11px] tabular-nums text-[#868c98]">
                            {formatRelativeTime(entry.timestamp)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[12px] text-[#6b7280]">
                          {entry.metadata}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[#868c98]">
                          <span>{entry.actorName}</span>
                          <RoleBadge role={entry.actorRole} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          )}
        </div>

        {/* Unified sticky unsaved changes bar */}
        <UnsavedChangesBar
          variant="drawer"
          changes={pendingChanges}
          saving={saving}
          onDiscard={discardAll}
          onSave={() => void handleSaveAll()}
        />
      </div>

      <ConfirmActionModal
        open={confirmDiscardOpen}
        title="Discard unsaved changes?"
        description={`You have ${pendingChanges.length} unsaved ${pendingChanges.length === 1 ? "change" : "changes"} for ${tenant.businessName}. Closing now will discard them.`}
        confirmLabel="Discard & close"
        cancelLabel="Keep editing"
        onCancel={() => setConfirmDiscardOpen(false)}
        onConfirm={() => {
          setConfirmDiscardOpen(false);
          onClose();
        }}
      />
    </div>
  );
}

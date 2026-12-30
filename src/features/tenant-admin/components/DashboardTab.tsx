"use client";

import { useMemo, useState } from "react";
import { getDisplayTenantDomain } from "@/lib/tenant/url";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { businessLabels } from "../lib/labels";
import { buildDeterministicQrMatrix, downloadQrPng } from "../lib/qr-canvas";
import type { TenantAdminTab } from "../types";
import { AdminButton, AdminCard, StatusPill } from "./ui";

interface DashboardTabProps {
  onNavigateTab: (tab: TenantAdminTab) => void;
}

function getGreetingKey(): "greetingMorning" | "greetingAfternoon" | "greetingEvening" {
  const hour = new Date().getHours();
  if (hour < 12) return "greetingMorning";
  if (hour < 17) return "greetingAfternoon";
  return "greetingEvening";
}

function formatShortDate(raw: string): string {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function buildSafeWhatsAppUrl(phone: string, text: string): string {
  const digits = phone.replace(/\D/g, "");
  const normalized = digits.length > 10 ? digits : `91${digits}`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function DashboardTab({ onNavigateTab }: DashboardTabProps) {
  const {
    workspace,
    template,
    liveSiteUrl,
    canManageSection,
    hasFeature,
    showToast,
    locale,
    t,
  } = useTenantAdmin();
  const [copiedUrl, setCopiedUrl] = useState(false);

  const displayDomain = workspace
    ? getDisplayTenantDomain(workspace.subdomain)
    : "";
  const qrMatrix = useMemo(
    () =>
      buildDeterministicQrMatrix(
        liveSiteUrl && liveSiteUrl !== "#" ? liveSiteUrl : displayDomain || "elite",
        21
      ),
    [liveSiteUrl, displayDomain]
  );

  if (!workspace || !template) return null;

  const labels = businessLabels[workspace.businessType];
  const canHighlights = canManageSection("highlights");
  const canCatalogue = canManageSection("catalogue");
  const canSchedule = canManageSection("schedule");
  const canContact = canManageSection("contact");
  const canInbox = canContact && hasFeature("enquiry_inbox");

  const newRequests = workspace.requests.filter((r) => r.status === "new");
  const activeHighlights = workspace.highlights.filter((h) => h.enabled);
  const usedMb = Number((workspace.storageUsedBytes / (1024 * 1024)).toFixed(1));
  const limitMb = Math.max(1, workspace.storageLimitMb || 250);
  const storagePct = Math.min(100, Math.round((usedMb / limitMb) * 100));

  const primaryAddress =
    workspace.branches.find((b) => b.isPrimary)?.address ??
    workspace.contact.address;
  const hasRealAddress =
    Boolean(primaryAddress.trim()) &&
    !/update your address/i.test(primaryAddress);

  // Smart Launch Checklist — automatically hides once every item is done
  const checklist = [
    canContact && {
      id: "address",
      label: t("checklistAddress"),
      hint: t("checklistAddressHint"),
      done: hasRealAddress,
      tab: "contact" as const,
    },
    {
      id: "logo",
      label: t("checklistLogo"),
      hint: t("checklistLogoHint"),
      done: Boolean(workspace.headerLogoUrl || workspace.primaryLogoUrl),
      tab: "logo" as const,
    },
    canSchedule && {
      id: "hours",
      label: t("checklistHours"),
      hint: t("checklistHoursHint", { count: workspace.schedule.length }),
      done: workspace.schedule.length > 0,
      tab: "schedule" as const,
    },
    canHighlights && {
      id: "highlight",
      label:
        locale === "en"
          ? `Post your first ${labels.highlightSingular}`
          : t("checklistOffer"),
      hint: t("checklistOfferHint"),
      done: activeHighlights.length > 0,
      tab: "highlights" as const,
    },
  ].filter(Boolean) as Array<{
    id: string;
    label: string;
    hint: string;
    done: boolean;
    tab: TenantAdminTab;
  }>;

  const completedCount = checklist.filter((c) => c.done).length;
  const showChecklist =
    checklist.length > 0 && completedCount < checklist.length;

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText(liveSiteUrl);
      setCopiedUrl(true);
      showToast("Website link copied");
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      showToast("Copy failed — select the domain URL to copy");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Clean Workspace Greeting */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-1.5 flex items-center gap-2">
            <StatusPill
              tone={
                workspace.status === "inactive"
                  ? "danger"
                  : workspace.status === "trial"
                    ? "warn"
                    : "ok"
              }
            >
              {workspace.status === "inactive"
                ? t("statusSuspended")
                : workspace.status === "trial"
                  ? t("statusTrial")
                  : t("statusLive")}
            </StatusPill>
            <button
              type="button"
              onClick={() => void handleCopyUrl()}
              className="cursor-pointer font-mono text-[12px] text-[var(--adm-muted)] hover:text-[var(--adm-text)] hover:underline"
            >
              {copiedUrl ? t("copiedLink") : displayDomain}
            </button>
          </div>
          <h1 className="text-[22px] font-semibold leading-snug tracking-[-0.025em] text-[var(--adm-text)] sm:text-[24px]">
            {t(getGreetingKey())}, {workspace.ownerName}
          </h1>
          <p className="mt-0.5 text-[13px] text-[var(--adm-muted)]">
            {t("dashboardSubtitle", { name: workspace.businessName })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canHighlights && (
            <AdminButton onClick={() => onNavigateTab("highlights")}>
              + {locale === "en" ? labels.addHighlightLabel : t("add")}
            </AdminButton>
          )}
          <AdminButton
            variant="secondary"
            onClick={() => void handleCopyUrl()}
          >
            {copiedUrl ? t("copiedLink") : t("copyLink")}
          </AdminButton>
        </div>
      </div>

      {/* 4 Calm KPI Metrics Row */}
      <div
        data-tour="dashboard-overview"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <button
          type="button"
          onClick={() => canInbox && onNavigateTab("requests")}
          className="cursor-pointer rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-4 text-left shadow-[var(--adm-shadow-xs)] transition-colors hover:bg-[var(--adm-surface-hover)]"
        >
          <p className="text-[12px] font-medium leading-snug text-[var(--adm-muted)]">
            {t("kpiNewEnquiries")}
          </p>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-[24px] font-semibold tabular-nums leading-none text-[var(--adm-text)]">
              {canInbox ? newRequests.length : "—"}
            </span>
            {canInbox && newRequests.length > 0 && (
              <span className="text-[11.5px] font-medium text-[var(--adm-accent-ink)]">
                {t("kpiNeedsReply")}
              </span>
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => canHighlights && onNavigateTab("highlights")}
          className="cursor-pointer rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-4 text-left shadow-[var(--adm-shadow-xs)] transition-colors hover:bg-[var(--adm-surface-hover)]"
        >
          <p className="text-[12px] font-medium leading-snug text-[var(--adm-muted)]">
            {locale === "en"
              ? `Active ${labels.highlightsNav.toLowerCase()}`
              : t("kpiActiveOffers")}
          </p>
          <p className="mt-1.5 text-[24px] font-semibold tabular-nums leading-none text-[var(--adm-text)]">
            {canHighlights ? activeHighlights.length : "—"}
          </p>
        </button>

        <button
          type="button"
          onClick={() => canCatalogue && onNavigateTab("catalogue")}
          className="cursor-pointer rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-4 text-left shadow-[var(--adm-shadow-xs)] transition-colors hover:bg-[var(--adm-surface-hover)]"
        >
          <p className="text-[12px] font-medium leading-snug text-[var(--adm-muted)]">
            {locale === "en" ? `${labels.catalogueNav} live` : t("kpiItemsLive")}
          </p>
          <p className="mt-1.5 text-[24px] font-semibold tabular-nums leading-none text-[var(--adm-text)]">
            {canCatalogue
              ? workspace.catalogue.filter((i) => i.available).length
              : "—"}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab("billing")}
          className="cursor-pointer rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-4 text-left shadow-[var(--adm-shadow-xs)] transition-colors hover:bg-[var(--adm-surface-hover)]"
        >
          <div className="flex items-center justify-between text-[12px] font-medium leading-snug text-[var(--adm-muted)]">
            <span>{t("kpiStorage")}</span>
            <span className="tabular-nums">{storagePct}%</span>
          </div>
          <p className="mt-1.5 text-[18px] font-semibold tabular-nums leading-none text-[var(--adm-text)]">
            {usedMb} <span className="text-[12px] font-normal text-[var(--adm-muted)]">/ {limitMb} MB</span>
          </p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--adm-surface-alt)]">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${Math.max(storagePct, usedMb > 0 ? 3 : 0)}%`,
                backgroundColor:
                  storagePct >= 90 ? "#dc2626" : "var(--adm-accent)",
              }}
            />
          </div>
        </button>
      </div>

      {/* Main Split: Setup/Inbox + Counter QR */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.55fr_0.45fr]">
        <div className="flex flex-col gap-5">
          {/* Smart Setup Checklist (hides automatically once complete) */}
          {showChecklist && (
            <AdminCard className="overflow-hidden">
              <div className="flex items-center justify-between gap-3 border-b border-[var(--adm-border)] px-5 py-3.5">
                <div>
                  <h2 className="text-[14px] font-semibold text-[var(--adm-text)]">
                    {t("checklistTitle")}
                  </h2>
                  <p className="text-[12px] text-[var(--adm-muted)]">
                    {t("checklistProgress", {
                      done: completedCount,
                      total: checklist.length,
                    })}
                  </p>
                </div>
                <span className="text-[12px] font-semibold tabular-nums text-[var(--adm-accent-ink)]">
                  {Math.round((completedCount / checklist.length) * 100)}%
                </span>
              </div>
              <ul className="divide-y divide-[var(--adm-border-subtle)]">
                {checklist.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onNavigateTab(item.tab)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-[var(--adm-surface-hover)]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold"
                          style={
                            item.done
                              ? {
                                  borderColor: "var(--adm-ok-text)",
                                  backgroundColor: "var(--adm-ok-bg)",
                                  color: "var(--adm-ok-text)",
                                }
                              : {
                                  borderColor: "var(--adm-border)",
                                  color: "transparent",
                                }
                          }
                        >
                          ✓
                        </span>
                        <div className="min-w-0">
                          <p
                            className={
                              item.done
                                ? "truncate text-[13px] font-medium text-[var(--adm-muted)] line-through"
                                : "truncate text-[13px] font-medium text-[var(--adm-text)]"
                            }
                          >
                            {item.label}
                          </p>
                          <p className="truncate text-[11.5px] text-[var(--adm-muted)]">
                            {item.hint}
                          </p>
                        </div>
                      </div>
                      {!item.done && (
                        <span className="shrink-0 text-[12px] font-medium text-[var(--adm-accent-ink)]">
                          {t("startBtn")}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </AdminCard>
          )}

          {/* Needs Your Reply */}
          {canInbox && (
            <AdminCard className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-[var(--adm-border)] px-5 py-3.5">
                <div>
                  <h2 className="text-[14px] font-semibold text-[var(--adm-text)]">
                    {t("recentEnquiries")}
                  </h2>
                  <p className="text-[12px] text-[var(--adm-muted)]">
                    {newRequests.length === 0
                      ? t("allCaughtUp")
                      : `${newRequests.length} ${t("kpiNeedsReply").toLowerCase()}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigateTab("requests")}
                  className="cursor-pointer text-[12.5px] font-medium text-[var(--adm-accent-ink)] hover:underline"
                >
                  {t("openInbox")}
                </button>
              </div>

              {newRequests.length === 0 ? (
                <div className="px-5 py-9 text-center">
                  <p className="text-[13px] text-[var(--adm-muted)]">
                    Customer orders and requests submitted on your website appear here instantly.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[var(--adm-border-subtle)]">
                  {newRequests.slice(0, 4).map((req) => (
                    <li
                      key={req.id}
                      className="flex flex-col justify-between gap-2.5 px-5 py-3.5 transition-colors hover:bg-[var(--adm-surface-hover)] sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--adm-accent)]" />
                          <p className="truncate text-[13.5px] font-semibold text-[var(--adm-text)]">
                            {req.customerName}
                          </p>
                          <span className="text-[11.5px] text-[var(--adm-muted)]">
                            · {formatShortDate(req.createdAt)}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-[12.5px] text-[var(--adm-muted)]">
                          {req.summary}
                        </p>
                      </div>

                      <a
                        href={buildSafeWhatsAppUrl(
                          req.phone,
                          `Hi ${req.customerName}, thanks for contacting ${workspace.businessName}!`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-8 shrink-0 items-center justify-center rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-[12px] font-medium text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)]"
                      >
                        WhatsApp ↗
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </AdminCard>
          )}
        </div>

        {/* Counter-ready QR Card */}
        <AdminCard className="flex flex-col items-center p-5 text-center lg:self-start">
          <h2 className="text-[14px] font-semibold text-[var(--adm-text)]">
            {t("shopQrTitle")}
          </h2>
          <p className="mt-0.5 text-[12px] text-[var(--adm-muted)]">
            {t("shopQrHint")}
          </p>

          <div className="my-4 rounded-xl border border-[#e5e7eb] bg-white p-3 shadow-xs">
            <svg
              width="124"
              height="124"
              viewBox="0 0 21 21"
              aria-label={`QR code for ${liveSiteUrl}`}
            >
              {qrMatrix.map((row, r) =>
                row.map((cell, c) =>
                  cell ? (
                    <rect
                      key={`${r}-${c}`}
                      x={c}
                      y={r}
                      width="0.95"
                      height="0.95"
                      fill="#111827"
                    />
                  ) : null
                )
              )}
            </svg>
          </div>

          <p className="mb-3 truncate max-w-full font-mono text-[11px] text-[var(--adm-muted)]">
            {displayDomain}
          </p>

          <AdminButton
            variant="secondary"
            size="sm"
            className="w-full"
            onClick={() => {
              downloadQrPng({
                url: liveSiteUrl,
                businessName: workspace.businessName,
                accentColor: template.colors.accent,
              });
              showToast("QR code PNG downloaded");
            }}
          >
            {t("downloadQr")}
          </AdminButton>
        </AdminCard>
      </div>
    </div>
  );
}

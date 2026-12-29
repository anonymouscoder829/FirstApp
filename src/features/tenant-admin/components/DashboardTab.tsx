"use client";

import { useMemo, useState } from "react";
import { getThemePreviewPath } from "@/lib/preview";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { businessLabels } from "../lib/labels";
import { buildDeterministicQrMatrix, downloadQrPng } from "../lib/qr-canvas";
import type { TenantAdminTab } from "../types";
import { AdminButton, AdminCard } from "./ui";

interface DashboardTabProps {
  onNavigateTab: (tab: TenantAdminTab) => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function DashboardTab({ onNavigateTab }: DashboardTabProps) {
  const { workspace, template, showToast } = useTenantAdmin();
  const [copiedUrl, setCopiedUrl] = useState(false);

  const siteUrl = workspace ? `https://${workspace.subdomain}.elite.com` : "";
  const qrMatrix = useMemo(
    () => buildDeterministicQrMatrix(siteUrl || "elite.com", 21),
    [siteUrl]
  );

  if (!workspace || !template) return null;

  const labels = businessLabels[workspace.businessType];
  const newRequests = workspace.requests.filter((r) => r.status === "new");
  const activeHighlight = workspace.highlights.find((h) => h.enabled);
  const previewHref = getThemePreviewPath(
    workspace.businessType,
    workspace.themeSlug
  );

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText(siteUrl);
      setCopiedUrl(true);
      showToast("Website link copied");
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      window.prompt("Copy your website link:", siteUrl);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Warm personal hero greeting in the shop's own theme */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 inline-flex items-center gap-2 text-[12.5px] font-medium text-[var(--adm-muted)]">
            <span className="h-2 w-2 rounded-full bg-[#12b76a]" />
            <span>{workspace.businessName} is live</span>
          </p>
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.025em] text-[var(--adm-text)] [font-family:var(--adm-heading-font)] sm:text-[32px]">
            {getGreeting()}, {workspace.ownerName}
          </h1>
          <p className="mt-1 text-[14px] text-[var(--adm-muted)]">
            Everything looks ready. Here is what needs your attention today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <AdminButton variant="secondary" size="sm" onClick={handleCopyUrl}>
            {copiedUrl ? "Copied link" : `${workspace.subdomain}.elite.com`}
          </AdminButton>
          <a
            href={previewHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-8 items-center justify-center rounded-[var(--adm-radius-sm)] bg-[var(--adm-accent)] px-3 text-[12.5px] font-semibold text-[var(--adm-accent-text)] hover:opacity-90"
          >
            View my site ↗
          </a>
        </div>
      </div>

      {/* Daily Hook Spotlight Card */}
      <section className="overflow-hidden rounded-[var(--adm-radius-lg)] bg-[var(--adm-hero-bg)] p-6 text-[var(--adm-hero-text)] shadow-[var(--adm-shadow)] sm:p-7">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="max-w-[540px]">
            <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.06em]">
              Daily hook · {labels.highlightsTitle}
            </span>
            {activeHighlight ? (
              <>
                <h2 className="mt-3 text-[22px] font-bold leading-snug [font-family:var(--adm-heading-font)] sm:text-[25px]">
                  {activeHighlight.title}
                </h2>
                <p className="mt-1.5 text-[14px] opacity-85">
                  {activeHighlight.body}
                  {activeHighlight.priceTag ? ` · ${activeHighlight.priceTag}` : ""}
                </p>
              </>
            ) : (
              <>
                <h2 className="mt-3 text-[22px] font-bold [font-family:var(--adm-heading-font)]">
                  No active {labels.highlightSingular} posted today
                </h2>
                <p className="mt-1.5 text-[14px] opacity-85">
                  Post a fresh update so regulars have a reason to visit your
                  site and share it on WhatsApp status.
                </p>
              </>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigateTab("highlights")}
              className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] bg-[var(--adm-accent)] px-4 text-[13.5px] font-semibold text-[var(--adm-accent-text)] transition-opacity hover:opacity-90"
            >
              {activeHighlight
                ? "Edit & share on WhatsApp"
                : labels.quickPostAction}
            </button>
          </div>
        </div>
      </section>

      {/* Quick Actions (4 big thumb-friendly tiles) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(
          [
            {
              label: labels.quickPostAction,
              hint: "Share on WhatsApp",
              tab: "highlights" as const,
            },
            {
              label: labels.quickAddItemAction,
              hint: `${workspace.catalogue.length} live`,
              tab: "catalogue" as const,
            },
            {
              label: "Upload photos",
              hint: `${workspace.photos.length} in gallery`,
              tab: "gallery" as const,
            },
            {
              label: "Update hours",
              hint: `${workspace.schedule.length} slots`,
              tab: "schedule" as const,
            },
          ] as const
        ).map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={() => onNavigateTab(action.tab)}
            className="flex cursor-pointer flex-col items-start rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-4 text-left transition-colors hover:border-[var(--adm-accent)] hover:bg-[var(--adm-surface-alt)]"
          >
            <span className="text-[13.5px] font-semibold text-[var(--adm-text)]">
              {action.label}
            </span>
            <span className="mt-1 text-[12px] text-[var(--adm-muted)]">
              {action.hint}
            </span>
          </button>
        ))}
      </div>

      {/* Main grid: Unread Requests + Counter QR Code */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.45fr_0.55fr]">
        <AdminCard className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--adm-border)] px-5 py-4">
            <div>
              <h2 className="text-[16px] font-bold text-[var(--adm-text)] [font-family:var(--adm-heading-font)]">
                Needs your reply
              </h2>
              <p className="text-[12px] text-[var(--adm-muted)]">
                {newRequests.length === 0
                  ? "You are all caught up!"
                  : `${newRequests.length} new customer ${newRequests.length === 1 ? "request" : "requests"} waiting`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("requests")}
              className="cursor-pointer text-[12.5px] font-semibold text-[var(--adm-accent)] hover:underline"
            >
              Open inbox →
            </button>
          </div>

          {newRequests.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-[13.5px] text-[var(--adm-muted)]">
                New orders and enquiries will show up here right away.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--adm-border)]">
              {newRequests.slice(0, 3).map((req) => (
                <li
                  key={req.id}
                  className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--adm-accent)]" />
                      <p className="truncate text-[14px] font-semibold text-[var(--adm-text)]">
                        {req.customerName}
                      </p>
                      <span className="text-[11.5px] text-[var(--adm-muted)]">
                        · {req.createdAt}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-[13px] text-[var(--adm-muted)]">
                      {req.summary}
                    </p>
                  </div>

                  <a
                    href={`https://wa.me/91${req.phone.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(
                      `Hi ${req.customerName}, thanks for contacting ${workspace.businessName}!`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 shrink-0 items-center justify-center rounded-[var(--adm-radius-sm)] bg-[var(--adm-accent)] px-3 text-[12px] font-semibold text-[var(--adm-accent-text)] hover:opacity-90"
                  >
                    Reply on WhatsApp
                  </a>
                </li>
              ))}
            </ul>
          )}
        </AdminCard>

        {/* Counter-ready QR Code Card */}
        <AdminCard className="flex flex-col items-center p-5 text-center">
          <h2 className="text-[15px] font-bold text-[var(--adm-text)] [font-family:var(--adm-heading-font)]">
            Your site QR code
          </h2>
          <p className="mt-0.5 text-[12px] text-[var(--adm-muted)]">
            Print for your shop counter or menu card
          </p>

          <div className="my-4 rounded-xl border border-[#e5e7eb] bg-white p-3 shadow-xs">
            <svg
              width="128"
              height="128"
              viewBox="0 0 21 21"
              aria-label={`QR code for ${siteUrl}`}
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

          <p className="mb-3 font-mono text-[11.5px] text-[var(--adm-muted)]">
            {workspace.subdomain}.elite.com
          </p>

          <AdminButton
            variant="secondary"
            size="sm"
            className="w-full"
            onClick={() => {
              downloadQrPng({
                url: siteUrl,
                businessName: workspace.businessName,
                accentColor: template.colors.accent,
              });
              showToast("QR code PNG downloaded");
            }}
          >
            Download QR PNG
          </AdminButton>
        </AdminCard>
      </div>
    </div>
  );
}

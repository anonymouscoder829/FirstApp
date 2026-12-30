"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { getBusinessTypeManifest } from "@/config/business-types";
import { getDisplayTenantDomain } from "@/lib/tenant/url";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { getLocaleOption } from "../i18n";
import { buildAdminThemeVars } from "../lib/admin-theme";
import { businessLabels } from "../lib/labels";
import type { TenantAdminTab } from "../types";
import { ForcePasswordModal } from "./ForcePasswordModal";
import { GuidedTour, type GuidedTourStep } from "./GuidedTour";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { StatusPill, SubTabs } from "./ui";

type HubId = "home" | "inbox" | "daily" | "catalog" | "builder" | "settings";

interface HubItemDef {
  id: TenantAdminTab;
  label: string;
}

interface HubDef {
  id: HubId;
  label: string;
  items: HubItemDef[];
  badge?: number;
}

function HubIcon({ id }: { id: HubId }) {
  const cls = "h-[17px] w-[17px] shrink-0";
  switch (id) {
    case "home":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
        </svg>
      );
    case "inbox":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 12h-6l-2 3h-4l-2-3H2" />
          <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
        </svg>
      );
    case "daily":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2l2.4 7.4H22l-6 4.4 2.3 7.2L12 16.6 5.7 21l2.3-7.2-6-4.4h7.6z" />
        </svg>
      );
    case "catalog":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
          <rect width="7" height="7" x="3" y="3" rx="1" />
          <rect width="7" height="7" x="14" y="3" rx="1" />
          <rect width="7" height="7" x="14" y="14" rx="1" />
          <rect width="7" height="7" x="3" y="14" rx="1" />
        </svg>
      );
    case "builder":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
          <rect width="18" height="18" x="3" y="3" rx="2" />
          <path d="M3 9h18" />
          <path d="M9 21V9" />
        </svg>
      );
    case "settings":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
  }
}

interface TenantAdminShellProps {
  activeTab: TenantAdminTab;
  onSelectTab: (tab: TenantAdminTab) => void;
  children: ReactNode;
}

export function TenantAdminShell({
  activeTab,
  onSelectTab,
  children,
}: TenantAdminShellProps) {
  const {
    workspace,
    template,
    isImpersonating,
    liveSiteUrl,
    previewVersion,
    bumpPreview,
    tourOpen,
    startTour,
    completeTour,
    canManageSection,
    hasFeature,
    logout,
    refreshWorkspace,
    toast,
    dismissToast,
    locale,
    t,
  } = useTenantAdmin();
  const localeFontStack = getLocaleOption(locale).fontStack;

  const [moreOpen, setMoreOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<"mobile" | "desktop">("mobile");
  const [accountOpen, setAccountOpen] = useState(false);

  // Strict Layer A / Layer B tab visibility (zero UI/API contradiction)
  const allowRequests =
    Boolean(workspace) &&
    canManageSection("contact") &&
    hasFeature("enquiry_inbox");
  const allowHighlights = Boolean(workspace) && canManageSection("highlights");
  const allowCatalogue = Boolean(workspace) && canManageSection("catalogue");
  const allowSchedule = Boolean(workspace) && canManageSection("schedule");
  const allowSlideshow = Boolean(workspace) && canManageSection("hero");
  const allowGallery = Boolean(workspace) && canManageSection("gallery");
  const allowTeam = Boolean(workspace) && canManageSection("team");
  const allowReviews =
    Boolean(workspace) &&
    workspace!.businessTypeSections.some(
      (m) => m.sectionKey === "reviews" && m.enabled
    );
  const allowAbout =
    Boolean(workspace) &&
    (canManageSection("about") || canManageSection("faq"));
  const allowContact =
    Boolean(workspace) &&
    (canManageSection("contact") || canManageSection("announcement"));

  // Redirect to Home if Superadmin revokes the current tab mid-session
  useEffect(() => {
    if (!workspace) return;
    const allowedMap: Record<TenantAdminTab, boolean> = {
      dashboard: true,
      requests: allowRequests,
      highlights: allowHighlights,
      catalogue: allowCatalogue,
      schedule: allowSchedule,
      slideshow: allowSlideshow,
      gallery: allowGallery,
      sections: true,
      team: allowTeam,
      reviews: allowReviews,
      about: allowAbout,
      contact: allowContact,
      logo: true,
      billing: true,
    };
    if (!allowedMap[activeTab]) {
      onSelectTab("dashboard");
    }
  }, [
    workspace,
    activeTab,
    allowRequests,
    allowHighlights,
    allowCatalogue,
    allowSchedule,
    allowSlideshow,
    allowGallery,
    allowTeam,
    allowReviews,
    allowAbout,
    allowContact,
    onSelectTab,
  ]);

  const hubs = useMemo<HubDef[]>(() => {
    if (!workspace) return [];
    const labels = businessLabels[workspace.businessType];
    const newRequestsCount = workspace.requests.filter(
      (r) => r.status === "new"
    ).length;

    const catalogItems: HubItemDef[] = [
      ...(allowCatalogue ? [{ id: "catalogue" as const, label: labels.catalogueNav }] : []),
      ...(allowSchedule ? [{ id: "schedule" as const, label: labels.scheduleNav }] : []),
      ...(allowTeam ? [{ id: "team" as const, label: labels.teamNav }] : []),
    ];

    const builderItems: HubItemDef[] = [
      ...(allowSlideshow ? [{ id: "slideshow" as const, label: t("subSlideshow") }] : []),
      ...(allowGallery ? [{ id: "gallery" as const, label: t("subGallery") }] : []),
      { id: "sections", label: t("subPageLayout") },
      ...(allowAbout ? [{ id: "about" as const, label: t("subAboutFaq") }] : []),
    ];

    const settingsItems: HubItemDef[] = [
      ...(allowContact ? [{ id: "contact" as const, label: t("subContactHours") }] : []),
      { id: "logo", label: t("subBrandPassword") },
      ...(allowReviews ? [{ id: "reviews" as const, label: t("subReviews") }] : []),
      { id: "billing", label: t("subPlanBilling") },
    ];

    return [
      {
        id: "home",
        label: t("navHome"),
        items: [{ id: "dashboard", label: t("subOverview") }],
      },
      ...(allowRequests
        ? [
            {
              id: "inbox" as const,
              label: t("navInbox"),
              badge: newRequestsCount > 0 ? newRequestsCount : undefined,
              items: [{ id: "requests" as const, label: labels.requestsNav }],
            },
          ]
        : []),
      ...(allowHighlights
        ? [
            {
              id: "daily" as const,
              label: locale === "en" ? labels.highlightsNav : t("navDaily"),
              items: [{ id: "highlights" as const, label: locale === "en" ? labels.highlightsNav : t("navDaily") }],
            },
          ]
        : []),
      ...(catalogItems.length > 0
        ? [
            {
              id: "catalog" as const,
              label:
                locale === "en"
                  ? getBusinessTypeManifest(workspace.businessType).hubLabel
                  : t("navCatalog"),
              items: catalogItems,
            },
          ]
        : []),
      {
        id: "builder",
        label: t("navWebsite"),
        items: builderItems,
      },
      {
        id: "settings",
        label: t("navSettings"),
        items: settingsItems,
      },
    ];
  }, [
    workspace,
    allowRequests,
    allowHighlights,
    allowCatalogue,
    allowSchedule,
    allowTeam,
    allowSlideshow,
    allowGallery,
    allowAbout,
    allowContact,
    allowReviews,
    locale,
    t,
  ]);

  // Determine which hub owns the active tab
  const activeHub = useMemo<HubDef | null>(() => {
    return (
      hubs.find((h) => h.items.some((i) => i.id === activeTab)) ?? hubs[0] ?? null
    );
  }, [hubs, activeTab]);

  // Dynamic Layer A / Layer B safe 5-step first-login tour
  const tourSteps = useMemo<GuidedTourStep[]>(() => {
    const hasDaily = allowHighlights;
    const hasCatalog = allowCatalogue || allowSchedule || allowTeam;
    const list: GuidedTourStep[] = [
      {
        id: "overview",
        targets: ["dashboard-overview", "hub-home"],
        titleKey: "tourStep1Title",
        descKey: "tourStep1Desc",
        preferredSide: "bottom",
      },
    ];
    if (allowRequests) {
      list.push({
        id: "inbox",
        targets: ["hub-inbox"],
        titleKey: "tourStep2Title",
        descKey: "tourStep2Desc",
        preferredSide: "right",
      });
    }
    if (hasDaily || hasCatalog) {
      list.push({
        id: "catalog",
        targets: hasDaily ? ["hub-daily", "hub-catalog"] : ["hub-catalog", "hub-daily"],
        titleKey: "tourStep3Title",
        descKey: "tourStep3Desc",
        preferredSide: "right",
      });
    }
    list.push(
      {
        id: "builder",
        targets: ["hub-builder", "hub-settings"],
        titleKey: "tourStep4Title",
        descKey: "tourStep4Desc",
        preferredSide: "right",
      },
      {
        id: "preview-language",
        targets: ["preview-toggle", "language-switcher", "hub-settings"],
        titleKey: "tourStep5Title",
        descKey: "tourStep5Desc",
        preferredSide: "bottom",
      }
    );
    return list;
  }, [allowRequests, allowHighlights, allowCatalogue, allowSchedule, allowTeam]);

  // Keyboard Escape closes menus / preview pane
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setAccountOpen(false);
        setMoreOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!workspace || !template) return null;

  const domainLabel = getDisplayTenantDomain(workspace.subdomain);
  const logoSrc = workspace.headerLogoUrl ?? workspace.primaryLogoUrl ?? null;
  const activeItemLabel =
    activeHub?.items.find((i) => i.id === activeTab)?.label ?? t("subOverview");

  const previewSrc =
    liveSiteUrl !== "#"
      ? `${liveSiteUrl}${liveSiteUrl.includes("?") ? "&" : "?"}_pv=${previewVersion}`
      : "";

  const statusTone =
    workspace.status === "inactive"
      ? "danger"
      : workspace.status === "trial"
        ? "warn"
        : "ok";
  const statusLabel =
    workspace.status === "inactive"
      ? t("statusSuspended")
      : workspace.status === "trial"
        ? t("statusTrial")
        : t("statusLive");

  function handleSelect(tab: TenantAdminTab) {
    onSelectTab(tab);
    setMoreOpen(false);
    setAccountOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const mobileTabs = hubs.slice(0, 4);

  return (
    <div
      lang={locale}
      style={buildAdminThemeVars(template, localeFontStack)}
      className="flex min-h-screen flex-col bg-[var(--adm-bg)] text-[var(--adm-text)] [font-family:var(--adm-body-font)]"
    >
      {/* Audited Superadmin support-impersonation notice */}
      {isImpersonating && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/15 bg-[#111827] px-4 py-1.5 text-[12px] text-white sm:px-6">
          <span>
            Support view · Managing <strong>{workspace.businessName}</strong> ({domainLabel})
          </span>
          <Link
            href="/admin"
            className="font-medium underline underline-offset-2 hover:text-[#e5b84b]"
          >
            Back to Superadmin
          </Link>
        </div>
      )}

      {/* Suspended tenant banner */}
      {workspace.status === "inactive" && !isImpersonating && (
        <div className="border-b border-[#fecaca] bg-[#fef2f2] px-4 py-2 text-center text-[12.5px] font-medium text-[#b91c1c]">
          Your website is currently suspended. Contact support to reactivate editing and live access.
        </div>
      )}

      <div className="flex flex-1">
        {/* Desktop 6-Hub Sidebar — calm 60-30-10 restraint */}
        <aside className="hidden w-[236px] shrink-0 flex-col border-r border-[var(--adm-border)] bg-[var(--adm-surface)] lg:sticky lg:top-0 lg:flex lg:h-screen">
          {/* Shop Identity */}
          <div className="flex h-[56px] shrink-0 items-center gap-2.5 border-b border-[var(--adm-border)] px-4">
            {logoSrc ? (
              <img
                src={logoSrc}
                alt={workspace.businessName}
                className="h-8 w-8 shrink-0 rounded-[var(--adm-radius-sm)] object-contain"
              />
            ) : (
              <span
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--adm-radius-sm)] text-[14px] font-bold [font-family:var(--adm-brand-font)]"
                style={{
                  backgroundColor: template.colors.accent,
                  color: template.colors.accentText,
                }}
              >
                {workspace.businessName.charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-[14px] font-bold leading-tight text-[var(--adm-text)] [font-family:var(--adm-brand-font)]">
                {workspace.businessName}
              </p>
              <p className="truncate text-[11px] text-[var(--adm-muted)]">
                {domainLabel}
              </p>
            </div>
          </div>

          {/* 6 Calm Hubs */}
          <nav
            className="flex flex-1 flex-col gap-1 overflow-y-auto px-2.5 py-3"
            aria-label="Workspace navigation"
          >
            {hubs.map((hub) => {
              const isActive = activeHub?.id === hub.id;
              return (
                <button
                  key={hub.id}
                  type="button"
                  data-tour={`hub-${hub.id}`}
                  onClick={() => handleSelect(hub.items[0].id)}
                  className={cn(
                    "relative flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-[var(--adm-radius-sm)] px-3 py-1.5 text-left text-[13px] leading-snug transition-colors",
                    isActive
                      ? "bg-[var(--adm-accent-soft)] font-semibold text-[var(--adm-accent-ink)]"
                      : "font-medium text-[var(--adm-muted)] hover:bg-[var(--adm-surface-hover)] hover:text-[var(--adm-text)]"
                  )}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-full bg-[var(--adm-accent)]"
                    />
                  )}
                  <span className="inline-flex min-w-0 items-center gap-2.5">
                    <HubIcon id={hub.id} />
                    <span className="truncate">{hub.label}</span>
                  </span>
                  {hub.badge !== undefined && (
                    <span className="rounded-full bg-[var(--adm-accent)] px-1.5 py-[1px] text-[10.5px] font-bold tabular-nums text-[var(--adm-accent-text)]">
                      {hub.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact plan & owner footer */}
          <div className="border-t border-[var(--adm-border)] p-3">
            <button
              type="button"
              onClick={() => handleSelect("billing")}
              className="flex w-full cursor-pointer items-center justify-between rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-3 py-2 text-left transition-colors hover:bg-[var(--adm-surface-hover)]"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-[var(--adm-muted)]">
                  {t("currentPlan")}
                </p>
                <p className="truncate text-[12.5px] font-semibold capitalize text-[var(--adm-text)]">
                  {workspace.planTier} Plan
                </p>
              </div>
              <StatusPill tone={statusTone}>{statusLabel}</StatusPill>
            </button>
          </div>
        </aside>

        {/* Content Column + Optional Split Live Preview */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Sticky Calm Top Bar (Desktop & Mobile) */}
          <header className="sticky top-0 z-20 flex h-[56px] shrink-0 items-center justify-between gap-3 border-b border-[var(--adm-border)] bg-[var(--adm-header-bg)] px-4 backdrop-blur-md lg:px-6">
            {/* Left: Mobile logo OR Desktop Breadcrumb */}
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex items-center gap-2 lg:hidden">
                {logoSrc ? (
                  <img
                    src={logoSrc}
                    alt={workspace.businessName}
                    className="h-7 w-7 shrink-0 rounded-[var(--adm-radius-sm)] object-contain"
                  />
                ) : (
                  <span
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--adm-radius-sm)] text-[12px] font-bold [font-family:var(--adm-brand-font)]"
                    style={{
                      backgroundColor: template.colors.accent,
                      color: template.colors.accentText,
                    }}
                  >
                    {workspace.businessName.charAt(0).toUpperCase()}
                  </span>
                )}
                <p className="truncate text-[14px] font-bold text-[var(--adm-text)] [font-family:var(--adm-brand-font)]">
                  {workspace.businessName}
                </p>
              </div>

              <div className="hidden items-center gap-2 text-[13px] lg:flex">
                <span className="font-medium text-[var(--adm-muted)]">
                  {activeHub?.label}
                </span>
                {activeHub && activeHub.items.length > 1 && (
                  <>
                    <span className="text-[var(--adm-border)]">/</span>
                    <span className="font-semibold text-[var(--adm-text)]">
                      {activeItemLabel}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Right: Language Switcher + Live Preview toggle + Open Site + Account Menu */}
            <div className="flex shrink-0 items-center gap-2">
              <LanguageSwitcher variant="compact" />

              <button
                type="button"
                data-tour="preview-toggle"
                onClick={() => setPreviewOpen((v) => !v)}
                className={cn(
                  "hidden h-8 cursor-pointer items-center gap-1.5 rounded-[var(--adm-radius-sm)] border px-2.5 text-[12.5px] font-medium transition-colors lg:inline-flex",
                  previewOpen
                    ? "border-[var(--adm-accent-border)] bg-[var(--adm-accent-soft)] text-[var(--adm-accent-ink)]"
                    : "border-[var(--adm-border)] bg-[var(--adm-surface)] text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)]"
                )}
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="18" height="14" x="3" y="3" rx="2" />
                  <path d="M8 21h8" />
                  <path d="M12 17v4" />
                </svg>
                <span>{previewOpen ? t("hidePreview") : t("livePreview")}</span>
              </button>

              <a
                href={liveSiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1 rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2.5 text-[12.5px] font-medium text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)]"
              >
                <span>{t("viewSite")}</span>
                <span aria-hidden="true">↗</span>
              </a>

              {/* Owner account menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
                  aria-label="Account menu"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] text-[12px] font-semibold text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)]"
                >
                  {(workspace.ownerName || workspace.businessName)
                    .charAt(0)
                    .toUpperCase()}
                </button>
                {accountOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setAccountOpen(false)}
                    />
                    <div className="absolute right-0 top-10 z-40 w-[220px] rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-1.5 shadow-[var(--adm-shadow)]">
                      <div className="border-b border-[var(--adm-border)] px-3 py-2">
                        <p className="truncate text-[13px] font-semibold text-[var(--adm-text)]">
                          {workspace.ownerName}
                        </p>
                        <p className="truncate text-[11.5px] text-[var(--adm-muted)]">
                          {workspace.email}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelect("logo")}
                        className="mt-1 flex w-full cursor-pointer items-center rounded-[var(--adm-radius-sm)] px-3 py-2 text-left text-[12.5px] font-medium text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)]"
                      >
                        {t("subBrandPassword")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          void refreshWorkspace();
                        }}
                        className="flex w-full cursor-pointer items-center rounded-[var(--adm-radius-sm)] px-3 py-2 text-left text-[12.5px] font-medium text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)]"
                      >
                        {t("syncLiveData")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          onSelectTab("dashboard");
                          startTour();
                        }}
                        className="flex w-full cursor-pointer items-center rounded-[var(--adm-radius-sm)] px-3 py-2 text-left text-[12.5px] font-medium text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)]"
                      >
                        {t("tourReplayLabel")}
                      </button>
                      <div className="my-1 border-t border-[var(--adm-border)]" />
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          void logout();
                        }}
                        className="flex w-full cursor-pointer items-center rounded-[var(--adm-radius-sm)] px-3 py-2 text-left text-[12.5px] font-medium text-[var(--adm-danger-text)] hover:bg-[var(--adm-danger-bg)]"
                      >
                        {t("signOut")}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </header>

          {/* Body: Main Editor + Optional Live Preview Side-by-Side */}
          <div className="flex min-w-0 flex-1">
            <main className="mx-auto w-full min-w-0 flex-1 px-4 pb-24 pt-5 sm:px-6 lg:max-w-[1040px] lg:px-8 lg:pb-12 lg:pt-6">
              {/* Sub-tab bar inside grouped hubs (e.g. Catalog & Team / Website / Settings) */}
              {activeHub && activeHub.items.length > 1 && (
                <SubTabs
                  items={activeHub.items}
                  active={activeTab}
                  onChange={handleSelect}
                />
              )}
              {children}
            </main>

            {/* Desktop Split-Screen Live Site Preview Pane */}
            {previewOpen && previewSrc && (
              <aside className="hidden w-[420px] shrink-0 flex-col border-l border-[var(--adm-border)] bg-[var(--adm-surface)] xl:w-[460px] lg:sticky lg:top-[56px] lg:flex lg:h-[calc(100vh-56px)]">
                <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-[var(--adm-border)] px-3.5">
                  <div className="inline-flex rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-bg)] p-0.5 text-[11.5px]">
                    {(["mobile", "desktop"] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setPreviewDevice(d)}
                        className={cn(
                          "cursor-pointer rounded-[6px] px-2.5 py-1 font-medium capitalize transition-colors",
                          previewDevice === d
                            ? "bg-[var(--adm-surface)] text-[var(--adm-text)] shadow-xs"
                            : "text-[var(--adm-muted)]"
                        )}
                      >
                        {d === "mobile" ? t("mobile") : t("desktop")}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={bumpPreview}
                      title={t("reload")}
                      className="inline-flex h-7 cursor-pointer items-center rounded-[var(--adm-radius-sm)] px-2 text-[11.5px] font-medium text-[var(--adm-muted)] hover:bg-[var(--adm-surface-hover)] hover:text-[var(--adm-text)]"
                    >
                      {t("reload")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewOpen(false)}
                      aria-label="Close live preview"
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] text-[var(--adm-muted)] hover:bg-[var(--adm-surface-hover)] hover:text-[var(--adm-text)]"
                    >
                      ×
                    </button>
                  </div>
                </div>

                <div className="flex flex-1 items-start justify-center overflow-auto bg-[var(--adm-bg)] p-4">
                  <div
                    className={cn(
                      "overflow-hidden border border-[var(--adm-border)] bg-white shadow-[var(--adm-shadow)] transition-all duration-200",
                      previewDevice === "mobile"
                        ? "h-full max-h-[760px] w-[360px] rounded-[24px]"
                        : "h-full w-full rounded-[var(--adm-radius-lg)]"
                    )}
                  >
                    <iframe
                      key={`${previewDevice}-${previewVersion}`}
                      src={previewSrc}
                      title={`${workspace.businessName} live preview`}
                      className="h-full w-full border-0"
                    />
                  </div>
                </div>
              </aside>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Hub Bar (Fitts's Law: generous tap targets) */}
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex h-[62px] items-stretch border-t border-[var(--adm-border)] bg-[var(--adm-surface)]/95 backdrop-blur-md lg:hidden"
      >
        {mobileTabs.map((hub) => {
          const active = activeHub?.id === hub.id;
          return (
            <button
              key={hub.id}
              type="button"
              data-tour={`hub-${hub.id}`}
              onClick={() => handleSelect(hub.items[0].id)}
              className={cn(
                "relative flex flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium",
                active ? "text-[var(--adm-accent-ink)]" : "text-[var(--adm-muted)]"
              )}
            >
              <span className="relative">
                <HubIcon id={hub.id} />
                {hub.badge !== undefined && (
                  <span className="absolute -right-2 -top-1.5 inline-flex min-w-[16px] items-center justify-center rounded-full bg-[var(--adm-accent)] px-1 text-[9.5px] font-bold text-[var(--adm-accent-text)]">
                    {hub.badge}
                  </span>
                )}
              </span>
              <span className="truncate max-w-[70px]">{hub.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className="flex flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium text-[var(--adm-muted)]"
        >
          <svg className="h-[17px] w-[17px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <line x1="4" x2="20" y1="6" y2="6" />
            <line x1="4" x2="20" y1="12" y2="12" />
            <line x1="4" x2="20" y1="18" y2="18" />
          </svg>
          <span>{t("more")}</span>
        </button>
      </nav>

      {/* Mobile "More" Sheet */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/45 lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMoreOpen(false);
          }}
        >
          <div className="max-h-[82vh] w-full overflow-y-auto rounded-t-2xl border-t border-[var(--adm-border)] bg-[var(--adm-surface)] p-5 shadow-[var(--adm-shadow)]">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-[15px] font-semibold text-[var(--adm-text)]">
                {t("allSections")}
              </p>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="cursor-pointer rounded-[var(--adm-radius-sm)] px-2 py-1 text-[13px] font-medium text-[var(--adm-muted)]"
              >
                {t("close")}
              </button>
            </div>
            <div className="flex flex-col gap-4">
              {hubs.map((hub) => (
                <div key={hub.id}>
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--adm-muted)]">
                    {hub.label}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {hub.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        className={cn(
                          "flex min-h-10 cursor-pointer items-center rounded-[var(--adm-radius-sm)] border px-3 py-1.5 text-left text-[13px] font-medium leading-snug",
                          activeTab === item.id
                            ? "border-[var(--adm-accent-border)] bg-[var(--adm-accent-soft)] text-[var(--adm-accent-ink)]"
                            : "border-[var(--adm-border)] bg-[var(--adm-bg)] text-[var(--adm-text)]"
                        )}
                      >
                        <span className="truncate">{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--adm-border)] pt-4 text-[13px] text-[var(--adm-muted)]">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    void refreshWorkspace();
                  }}
                  className="cursor-pointer"
                >
                  {t("syncLiveData")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onSelectTab("dashboard");
                    startTour();
                  }}
                  className="cursor-pointer"
                >
                  {t("tourReplayLabel")}
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  void logout();
                }}
                className="cursor-pointer font-semibold text-[var(--adm-danger-text)]"
              >
                {t("signOut")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Forced password change modal (skipped during Superadmin impersonation) */}
      {workspace.mustChangePassword && !isImpersonating && <ForcePasswordModal />}

      {/* First-login 5-step guided tour (auto-triggers only after password change & never when impersonating) */}
      {!workspace.mustChangePassword && (
        <GuidedTour
          open={tourOpen}
          steps={tourSteps}
          onFinish={() => void completeTour()}
          onBeforeStep={(_step, index) => {
            if (index === 0 && activeTab !== "dashboard") {
              onSelectTab("dashboard");
            }
          }}
        />
      )}

      {/* Calm Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[74px] right-4 z-50 flex items-center gap-2 rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3.5 py-2.5 text-[13px] font-medium text-[var(--adm-text)] shadow-[var(--adm-shadow)] lg:bottom-5 lg:right-5"
        >
          <span
            className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
            style={{
              backgroundColor: "var(--adm-ok-bg)",
              color: "var(--adm-ok-text)",
            }}
          >
            ✓
          </span>
          <span>{toast}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss"
            className="ml-1 cursor-pointer text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

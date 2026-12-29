"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { getThemePreviewPath } from "@/lib/preview";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { buildAdminThemeVars } from "../lib/admin-theme";
import { businessLabels } from "../lib/labels";
import type { TenantAdminTab } from "../types";
import { ForcePasswordModal } from "./ForcePasswordModal";
import { ThemePreviewBar } from "./ThemePreviewBar";

function TabIcon({ id }: { id: TenantAdminTab }) {
  const cls = "h-[18px] w-[18px] shrink-0";
  switch (id) {
    case "dashboard":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
        </svg>
      );
    case "requests":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    case "highlights":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2l2.4 7.4H22l-6 4.4 2.3 7.2L12 16.6 5.7 21l2.3-7.2-6-4.4h7.6z" />
        </svg>
      );
    case "catalogue":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <line x1="8" x2="21" y1="6" y2="6" />
          <line x1="8" x2="21" y1="12" y2="12" />
          <line x1="8" x2="21" y1="18" y2="18" />
          <line x1="3" x2="3.01" y1="6" y2="6" />
          <line x1="3" x2="3.01" y1="12" y2="12" />
          <line x1="3" x2="3.01" y1="18" y2="18" />
        </svg>
      );
    case "schedule":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case "slideshow":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect width="18" height="12" x="3" y="6" rx="2" />
          <path d="M7 20h10" />
        </svg>
      );
    case "gallery":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect width="18" height="18" x="3" y="3" rx="2" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
        </svg>
      );
    case "sections":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect width="18" height="5" x="3" y="3" rx="1" />
          <rect width="18" height="5" x="3" y="10" rx="1" />
          <rect width="18" height="4" x="3" y="17" rx="1" />
        </svg>
      );
    case "team":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        </svg>
      );
    case "reviews":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4z" />
        </svg>
      );
    case "about":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      );
    case "contact":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72" />
        </svg>
      );
    case "logo":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
          <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
          <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125" />
        </svg>
      );
    case "billing":
      return (
        <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect width="20" height="14" x="2" y="5" rx="2" />
          <line x1="2" x2="22" y1="10" y2="10" />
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
  const { workspace, template, logout, resetDemoData, toast, dismissToast } =
    useTenantAdmin();
  const [moreOpen, setMoreOpen] = useState(false);

  if (!workspace || !template) return null;

  const labels = businessLabels[workspace.businessType];
  const newRequestsCount = workspace.requests.filter(
    (r) => r.status === "new"
  ).length;
  const previewHref = getThemePreviewPath(
    workspace.businessType,
    workspace.themeSlug
  );

  const navGroups: Array<{
    label: string;
    items: Array<{ id: TenantAdminTab; label: string; badge?: number }>;
  }> = [
    {
      label: "Today",
      items: [
        { id: "dashboard", label: "Home" },
        {
          id: "requests",
          label: labels.requestsNav,
          badge: newRequestsCount > 0 ? newRequestsCount : undefined,
        },
      ],
    },
    {
      label: "Your Website",
      items: [
        { id: "highlights", label: labels.highlightsNav },
        { id: "catalogue", label: labels.catalogueNav },
        { id: "schedule", label: labels.scheduleNav },
        { id: "slideshow", label: "Slideshow" },
        { id: "gallery", label: "Photos & Videos" },
        { id: "sections", label: "Page Sections" },
        { id: "team", label: labels.teamNav },
      ],
    },
    {
      label: "Trust & Story",
      items: [
        { id: "reviews", label: "Google Reviews" },
        { id: "about", label: "About & FAQ" },
      ],
    },
    {
      label: "Business",
      items: [
        { id: "contact", label: "Contact & Hours" },
        { id: "logo", label: "Logo & Theme" },
        { id: "billing", label: "Plan & Billing" },
      ],
    },
  ];

  // App-like mobile bottom tab bar (4 core daily tabs + More sheet)
  const mobileBottomTabs: Array<{
    id: TenantAdminTab;
    label: string;
    badge?: number;
  }> = [
    { id: "dashboard", label: "Home" },
    {
      id: "requests",
      label: "Requests",
      badge: newRequestsCount > 0 ? newRequestsCount : undefined,
    },
    { id: "highlights", label: workspace.businessType === "bakery" ? "Specials" : "Offers" },
    { id: "catalogue", label: workspace.businessType === "gym" ? "Plans" : workspace.businessType === "salon" ? "Services" : "Menu" },
  ];

  function handleSelect(tab: TenantAdminTab) {
    onSelectTab(tab);
    setMoreOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div
      style={buildAdminThemeVars(template)}
      className="flex min-h-screen flex-col bg-[var(--adm-bg)] text-[var(--adm-text)] transition-colors duration-300 [font-family:var(--adm-body-font)]"
    >
      {/* Demo-only theme & business-type switcher */}
      <ThemePreviewBar />

      <div className="flex flex-1">
        {/* Desktop Themed Sidebar */}
        <aside className="hidden w-[252px] shrink-0 flex-col border-r border-[var(--adm-border)] bg-[var(--adm-surface)] lg:sticky lg:top-0 lg:flex lg:h-[calc(100vh-37px)]">
          {/* Shop identity */}
          <div className="flex items-center gap-3 border-b border-[var(--adm-border)] px-5 py-4">
            <span
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--adm-radius-sm)] text-[15px] font-bold [font-family:var(--adm-heading-font)]"
              style={{
                backgroundColor: template.colors.accent,
                color: template.colors.accentText,
              }}
            >
              {workspace.businessName.charAt(0)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold leading-tight text-[var(--adm-text)] [font-family:var(--adm-heading-font)]">
                {workspace.businessName}
              </p>
              <p className="truncate text-[11.5px] text-[var(--adm-muted)]">
                {workspace.subdomain}.elite.com
              </p>
            </div>
          </div>

          <nav
            className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4"
            aria-label="Admin sections"
          >
            {navGroups.map((group) => (
              <div key={group.label}>
                <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--adm-muted)]">
                  {group.label}
                </p>
                <div className="flex flex-col gap-0.5">
                  {group.items.map((item) => {
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        className={cn(
                          "flex cursor-pointer items-center justify-between gap-2 rounded-[var(--adm-radius-sm)] px-3 py-2 text-left text-[13.5px] transition-colors",
                          active
                            ? "bg-[var(--adm-accent)] font-semibold text-[var(--adm-accent-text)]"
                            : "font-medium text-[var(--adm-muted)] hover:bg-[var(--adm-surface-alt)] hover:text-[var(--adm-text)]"
                        )}
                      >
                        <span className="inline-flex min-w-0 items-center gap-2.5">
                          <TabIcon id={item.id} />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge !== undefined && (
                          <span
                            className={cn(
                              "rounded-full px-1.5 py-[1px] text-[10.5px] font-bold tabular-nums",
                              active
                                ? "bg-black/20 text-current"
                                : "bg-[var(--adm-accent)] text-[var(--adm-accent-text)]"
                            )}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Footer actions */}
          <div className="flex flex-col gap-2 border-t border-[var(--adm-border)] p-3.5">
            <a
              href={previewHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-bg)] text-[12.5px] font-semibold text-[var(--adm-text)] hover:bg-[var(--adm-surface-alt)]"
            >
              View my site ↗
            </a>
            <div className="flex items-center justify-between px-1 pt-1 text-[11.5px] text-[var(--adm-muted)]">
              <button
                type="button"
                onClick={resetDemoData}
                className="cursor-pointer hover:text-[var(--adm-text)] hover:underline"
              >
                Reset demo
              </button>
              <button
                type="button"
                onClick={logout}
                className="cursor-pointer hover:text-[var(--adm-text)] hover:underline"
              >
                Sign out
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile top header */}
          <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-[var(--adm-border)] bg-[var(--adm-surface)]/95 px-4 backdrop-blur-md lg:hidden">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--adm-radius-sm)] text-[13px] font-bold [font-family:var(--adm-heading-font)]"
                style={{
                  backgroundColor: template.colors.accent,
                  color: template.colors.accentText,
                }}
              >
                {workspace.businessName.charAt(0)}
              </span>
              <p className="truncate text-[15px] font-bold text-[var(--adm-text)] [font-family:var(--adm-heading-font)]">
                {workspace.businessName}
              </p>
            </div>

            <a
              href={previewHref}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-2.5 py-1 text-[12px] font-semibold text-[var(--adm-text)]"
            >
              Live site ↗
            </a>
          </header>

          {/* Content area with safe padding above mobile bottom nav */}
          <main className="mx-auto w-full max-w-[1040px] flex-1 px-4 pb-24 pt-6 sm:px-7 lg:pb-12 lg:pt-8">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Tab Bar (app-like daily ergonomics!) */}
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-[var(--adm-border)] bg-[var(--adm-surface)]/98 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      >
        {mobileBottomTabs.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={cn(
                "relative flex h-[60px] cursor-pointer flex-col items-center justify-center gap-1 text-[10.5px] font-medium",
                active ? "text-[var(--adm-accent)]" : "text-[var(--adm-muted)]"
              )}
            >
              <span className="relative">
                <TabIcon id={item.id} />
                {item.badge !== undefined && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--adm-accent)] px-1 text-[9px] font-bold text-[var(--adm-accent-text)]">
                    {item.badge}
                  </span>
                )}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className="flex h-[60px] cursor-pointer flex-col items-center justify-center gap-1 text-[10.5px] font-medium text-[var(--adm-muted)]"
        >
          <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="4" x2="20" y1="6" y2="6" />
            <line x1="4" x2="20" y1="12" y2="12" />
            <line x1="4" x2="20" y1="18" y2="18" />
          </svg>
          <span>More</span>
        </button>
      </nav>

      {/* Mobile "More" slide-up sheet */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/50 backdrop-blur-[2px] lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMoreOpen(false);
          }}
        >
          <div className="max-h-[80vh] w-full overflow-y-auto rounded-t-2xl border-t border-[var(--adm-border)] bg-[var(--adm-surface)] p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-[16px] font-bold [font-family:var(--adm-heading-font)]">
                All sections
              </p>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="cursor-pointer rounded-md p-1 text-[var(--adm-muted)]"
              >
                ✕
              </button>
            </div>
            <div className="flex flex-col gap-4">
              {navGroups.map((group) => (
                <div key={group.label}>
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--adm-muted)]">
                    {group.label}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {group.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        className={cn(
                          "flex cursor-pointer items-center gap-2 rounded-[var(--adm-radius-sm)] border px-3 py-2.5 text-left text-[13px] font-medium",
                          activeTab === item.id
                            ? "border-[var(--adm-accent)] bg-[var(--adm-accent)] text-[var(--adm-accent-text)]"
                            : "border-[var(--adm-border)] bg-[var(--adm-bg)] text-[var(--adm-text)]"
                        )}
                      >
                        <TabIcon id={item.id} />
                        <span className="truncate">{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[var(--adm-border)] pt-4 text-[13px] text-[var(--adm-muted)]">
              <button type="button" onClick={resetDemoData} className="cursor-pointer">
                Reset demo data
              </button>
              <button type="button" onClick={logout} className="cursor-pointer font-semibold text-[var(--adm-text)]">
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Forced password change modal (Doc Sec. 6) */}
      {workspace.mustChangePassword && <ForcePasswordModal />}

      {/* Warm theme-matched toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[76px] right-4 z-50 flex items-center gap-2.5 rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-hero-bg)] px-4 py-2.5 text-[13px] font-medium text-[var(--adm-hero-text)] shadow-[var(--adm-shadow)] lg:bottom-5 lg:right-5"
        >
          <span>✓</span>
          <span>{toast}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss"
            className="ml-1 cursor-pointer opacity-70 hover:opacity-100"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

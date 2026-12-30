"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";
import { useSuperadmin } from "../context/SuperadminContext";
import type { DemoLead, SuperadminTab, TenantRecord } from "../types";
import { CreateTenantDrawer } from "./CreateTenantDrawer";

interface NavGroup {
  label: string;
  items: Array<{ id: SuperadminTab; label: string }>;
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Platform",
    items: [
      { id: "overview", label: "Overview" },
      { id: "leads", label: "Leads" },
      { id: "tenants", label: "Tenants" },
      { id: "billing", label: "Billing" },
    ],
  },
  {
    label: "Configuration",
    items: [
      { id: "catalog", label: "Catalog & Flags" },
      { id: "staff", label: "Staff" },
      { id: "audit", label: "Audit Log" },
    ],
  },
];

const TAB_TITLES: Record<SuperadminTab, string> = {
  overview: "Overview",
  leads: "Leads",
  tenants: "Tenants",
  billing: "Billing",
  catalog: "Catalog & Flags",
  staff: "Staff",
  audit: "Audit Log",
};

function NavIcon({ id }: { id: SuperadminTab }) {
  const common = "h-4 w-4 shrink-0";
  switch (id) {
    case "overview":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect width="7" height="7" x="3" y="3" rx="1" />
          <rect width="7" height="7" x="14" y="3" rx="1" />
          <rect width="7" height="7" x="14" y="14" rx="1" />
          <rect width="7" height="7" x="3" y="14" rx="1" />
        </svg>
      );
    case "leads":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
          <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
        </svg>
      );
    case "tenants":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 21h18" />
          <path d="M5 21V7l7-4 7 4v14" />
          <path d="M9 21v-4h6v4" />
        </svg>
      );
    case "billing":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect width="20" height="14" x="2" y="5" rx="2" />
          <line x1="2" x2="22" y1="10" y2="10" />
        </svg>
      );
    case "catalog":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z" />
          <path d="M3 12l9 4.5 9-4.5" />
          <path d="M3 16.5L12 21l9-4.5" />
        </svg>
      );
    case "staff":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "audit":
      return (
        <svg className={common} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
          <path d="M8 13h8" />
          <path d="M8 17h6" />
        </svg>
      );
  }
}

interface SuperadminShellProps {
  activeTab: SuperadminTab;
  onSelectTab: (tab: SuperadminTab) => void;
  onInspectTenant: (tenantId: string) => void;
  convertLead: DemoLead | null;
  onClearConvertLead: () => void;
  children: ReactNode;
}

export function SuperadminShell({
  activeTab,
  onSelectTab,
  onInspectTenant,
  convertLead,
  onClearConvertLead,
  children,
}: SuperadminShellProps) {
  const {
    session,
    logout,
    resetDemoData,
    state,
    isSuperuser,
    toast,
    dismissToast,
  } = useSuperadmin();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const flaggedCount = state.tenants.filter((t) => t.flaggedContent).length;
  const newLeadsCount = state.leads.filter((l) => l.status === "new").length;
  const drawerVisible = createOpen || Boolean(convertLead);

  useEffect(() => {
    if (!sidebarOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSidebarOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sidebarOpen]);

  function selectTab(tab: SuperadminTab) {
    onSelectTab(tab);
    setSidebarOpen(false);
  }

  return (
    <div className="flex min-h-screen bg-[#f8f9fb] text-[#111827]">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/25 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Quiet light enterprise sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[236px] flex-col border-r border-[#e6e8ec] bg-[#ffffff] transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[#eceef2] px-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[14px] font-semibold tracking-[-0.015em] text-[#111827]"
          >
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#111318]">
              <span className="block h-2 w-2 rotate-45 rounded-[1px] bg-[#e5b84b]" />
            </span>
            <span>{siteConfig.name}</span>
            <span className="text-[12px] font-normal text-[#868c98]">
              Admin
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="cursor-pointer rounded-md p-1 text-[#6b7280] hover:bg-[#f3f4f6] lg:hidden"
          >
            ×
          </button>
        </div>

        <nav
          className="flex flex-1 flex-col gap-5 overflow-y-auto px-2.5 py-4"
          aria-label="Superadmin sections"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-2.5 text-[11px] font-medium text-[#868c98]">
                {group.label}
              </p>
              <div className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectTab(item.id)}
                      className={cn(
                        "flex cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-[7px] text-left text-[13.5px] transition-colors",
                        active
                          ? "bg-[#f1f3f5] font-medium text-[#111827]"
                          : "font-normal text-[#525866] hover:bg-[#f7f8fa] hover:text-[#111827]"
                      )}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <span className={active ? "text-[#111827]" : "text-[#868c98]"}>
                          <NavIcon id={item.id} />
                        </span>
                        <span>{item.label}</span>
                      </span>
                      {item.id === "leads" && newLeadsCount > 0 && (
                        <span className="rounded-full bg-[#eff6ff] px-1.5 py-[1px] text-[10.5px] font-semibold tabular-nums text-[#1d4ed8]">
                          {newLeadsCount}
                        </span>
                      )}
                      {item.id === "tenants" && flaggedCount > 0 && (
                        <span className="rounded-full bg-[#fef2f2] px-1.5 py-[1px] text-[10.5px] font-semibold tabular-nums text-[#b91c1c]">
                          {flaggedCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom account + quiet demo reset */}
        <div className="shrink-0 border-t border-[#eceef2] p-3">
          {session && (
            <div className="mb-2 flex items-center gap-2.5 rounded-md px-1.5 py-1.5">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#111827] text-[11px] font-semibold text-white">
                {session.name.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-medium text-[#111827]">
                  {session.name}
                </p>
                <p className="truncate text-[11px] capitalize text-[#6b7280]">
                  {session.role}
                </p>
              </div>
              <button
                type="button"
                onClick={logout}
                title="Sign out"
                aria-label="Sign out"
                className="cursor-pointer rounded p-1 text-[#6b7280] transition-colors hover:bg-[#f3f4f6] hover:text-[#111827]"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" x2="9" y1="12" y2="12" />
                </svg>
              </button>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-[#f3f4f6] px-1.5 pt-2 text-[11px] text-[#868c98]">
            <span>Live database</span>
            <button
              type="button"
              onClick={resetDemoData}
              className="cursor-pointer font-medium text-[#525866] hover:text-[#111827] hover:underline"
            >
              Refresh
            </button>
          </div>
        </div>
      </aside>

      {/* Main workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-4 border-b border-[#e6e8ec] bg-white/90 px-4 backdrop-blur-sm sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#e5e7eb] text-[#374151] hover:bg-[#f3f4f6] lg:hidden"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </svg>
            </button>
            <div className="flex items-center gap-2 text-[14px]">
              <span className="hidden text-[#868c98] sm:inline">Admin</span>
              <span className="hidden text-[#d1d5db] sm:inline">/</span>
              <h1 className="font-semibold tracking-[-0.015em] text-[#111827]">
                {TAB_TITLES[activeTab]}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              href="/"
              className="hidden h-8 items-center rounded-md px-2.5 text-[12.5px] font-medium text-[#525866] transition-colors hover:bg-[#f3f4f6] hover:text-[#111827] sm:inline-flex"
            >
              Live site ↗
            </Link>

            <button
              type="button"
              disabled={!isSuperuser}
              onClick={() => setCreateOpen(true)}
              title={
                isSuperuser
                  ? "Provision a new tenant website"
                  : "Only Superuser can create tenants."
              }
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[12.5px] font-medium transition-colors",
                isSuperuser
                  ? "cursor-pointer bg-[#111827] text-white hover:bg-[#1f2937]"
                  : "cursor-not-allowed border border-[#e5e7eb] bg-[#f9fafb] text-[#9ca3af]"
              )}
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 5v14" />
                <path d="M5 12h14" />
              </svg>
              <span>Create tenant</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-7 sm:py-7">
          {children}
        </main>
      </div>

      {drawerVisible && (
        <CreateTenantDrawer
          initialLead={convertLead}
          onClose={() => {
            setCreateOpen(false);
            onClearConvertLead();
          }}
          onViewCreatedTenant={(tenant: TenantRecord) => {
            setCreateOpen(false);
            onClearConvertLead();
            onInspectTenant(tenant.id);
          }}
        />
      )}

      {/* Subtle status feedback toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-lg border border-[#27272a] bg-[#18181b] px-3.5 py-2.5 text-[13px] font-medium text-white shadow-lg"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#34d399]" />
          <span>{toast}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="cursor-pointer text-[#a1a1aa] hover:text-white"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}

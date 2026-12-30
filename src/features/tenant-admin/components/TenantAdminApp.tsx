"use client";

import { useState, type CSSProperties } from "react";
import { getTemplate, templatesByCategory } from "@/templates";
import {
  TenantAdminProvider,
  useTenantAdmin,
} from "../context/TenantAdminContext";
import { getLocaleOption } from "../i18n";
import { buildAdminThemeVars } from "../lib/admin-theme";
import type { TenantAdminTab } from "../types";
import { AboutFaqTab } from "./AboutFaqTab";
import { CatalogueTab } from "./CatalogueTab";
import { ContactBranchesTab } from "./ContactBranchesTab";
import { DashboardTab } from "./DashboardTab";
import { ForcePasswordModal } from "./ForcePasswordModal";
import { GalleryVideosTab } from "./GalleryVideosTab";
import { HighlightsTab } from "./HighlightsTab";
import { LogoThemeTab } from "./LogoThemeTab";
import { PlanBillingTab } from "./PlanBillingTab";
import { RequestsTab } from "./RequestsTab";
import { ReviewsTab } from "./ReviewsTab";
import { ScheduleTab } from "./ScheduleTab";
import { SectionsTab } from "./SectionsTab";
import { SlideshowTab } from "./SlideshowTab";
import { TeamTab } from "./TeamTab";
import { TenantAdminLogin } from "./TenantAdminLogin";
import { TenantAdminShell } from "./TenantAdminShell";

function TenantAdminGate() {
  const { hydrated, workspace, branding, passwordChangeRequired, locale } =
    useTenantAdmin();
  const [activeTab, setActiveTab] = useState<TenantAdminTab>("dashboard");
  const localeFontStack = getLocaleOption(locale).fontStack;

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f7f9]">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#d1d5db] border-t-[#111827]" />
      </div>
    );
  }

  if (passwordChangeRequired && !workspace) {
    const activeTemplate = branding
      ? getTemplate(branding.businessType, branding.themeSlug) ??
        templatesByCategory[branding.businessType][0]
      : null;

    return (
      <div
        lang={locale}
        style={
          activeTemplate
            ? buildAdminThemeVars(activeTemplate, localeFontStack)
            : ({
                "--adm-bg": "#f6f7f9",
                "--adm-surface": "#ffffff",
                "--adm-surface-alt": "#f3f4f6",
                "--adm-text": "#111827",
                "--adm-muted": "#6b7280",
                "--adm-border": "#e5e7eb",
                "--adm-accent": "#111827",
                "--adm-accent-text": "#ffffff",
                "--adm-danger-bg": "#fef2f2",
                "--adm-danger-text": "#b91c1c",
                "--adm-radius-sm": "8px",
                "--adm-radius-lg": "14px",
                "--adm-shadow": "0 12px 32px rgba(17,24,39,0.12)",
                ...(localeFontStack
                  ? {
                      "--adm-body-font": localeFontStack,
                      "--adm-heading-font": localeFontStack,
                    }
                  : {}),
              } as CSSProperties)
        }
        className="min-h-screen bg-[var(--adm-bg)] text-[var(--adm-text)] [font-family:var(--adm-body-font)]"
      >
        <ForcePasswordModal standalone />
      </div>
    );
  }

  if (!workspace) {
    return <TenantAdminLogin />;
  }

  return (
    <TenantAdminShell activeTab={activeTab} onSelectTab={setActiveTab}>
      {activeTab === "dashboard" && (
        <DashboardTab onNavigateTab={setActiveTab} />
      )}
      {activeTab === "requests" && <RequestsTab />}
      {activeTab === "highlights" && <HighlightsTab />}
      {activeTab === "catalogue" && <CatalogueTab />}
      {activeTab === "schedule" && <ScheduleTab />}
      {activeTab === "slideshow" && <SlideshowTab />}
      {activeTab === "gallery" && <GalleryVideosTab />}
      {activeTab === "sections" && <SectionsTab />}
      {activeTab === "team" && <TeamTab />}
      {activeTab === "reviews" && <ReviewsTab />}
      {activeTab === "about" && <AboutFaqTab />}
      {activeTab === "contact" && <ContactBranchesTab />}
      {activeTab === "logo" && <LogoThemeTab />}
      {activeTab === "billing" && <PlanBillingTab />}
    </TenantAdminShell>
  );
}

export function TenantAdminApp() {
  return (
    <TenantAdminProvider>
      <TenantAdminGate />
    </TenantAdminProvider>
  );
}

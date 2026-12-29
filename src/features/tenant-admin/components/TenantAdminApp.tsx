"use client";

import { useState } from "react";
import {
  TenantAdminProvider,
  useTenantAdmin,
} from "../context/TenantAdminContext";
import type { TenantAdminTab } from "../types";
import { AboutFaqTab } from "./AboutFaqTab";
import { CatalogueTab } from "./CatalogueTab";
import { ContactBranchesTab } from "./ContactBranchesTab";
import { DashboardTab } from "./DashboardTab";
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
  const { hydrated, workspace } = useTenantAdmin();
  const [activeTab, setActiveTab] = useState<TenantAdminTab>("dashboard");

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f7f9]">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#d1d5db] border-t-[#111827]" />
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

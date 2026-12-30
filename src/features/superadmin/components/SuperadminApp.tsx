"use client";

import { useState } from "react";
import { SuperadminProvider, useSuperadmin } from "../context/SuperadminContext";
import type { DemoLead, SuperadminTab } from "../types";
import { AuditLogTab } from "./AuditLogTab";
import { BillingTab } from "./BillingTab";
import { CatalogFlagsTab } from "./CatalogFlagsTab";
import { LeadsTab } from "./LeadsTab";
import { OverviewTab } from "./OverviewTab";
import { StaffTab } from "./StaffTab";
import { SuperadminLogin } from "./SuperadminLogin";
import { SuperadminShell } from "./SuperadminShell";
import { TenantsTab } from "./TenantsTab";

function SuperadminGate() {
  const { hydrated, session } = useSuperadmin();
  const [activeTab, setActiveTab] = useState<SuperadminTab>("overview");
  const [inspectTenantId, setInspectTenantId] = useState<string | null>(null);
  const [convertLead, setConvertLead] = useState<DemoLead | null>(null);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f7f9]">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#d1d5db] border-t-[#111827]" />
      </div>
    );
  }

  if (!session) {
    return <SuperadminLogin />;
  }

  function handleInspectTenant(tenantId: string) {
    setInspectTenantId(tenantId);
    setActiveTab("tenants");
  }

  return (
    <SuperadminShell
      activeTab={activeTab}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        if (tab !== "tenants") setInspectTenantId(null);
      }}
      onInspectTenant={handleInspectTenant}
      convertLead={convertLead}
      onClearConvertLead={() => setConvertLead(null)}
    >
      {activeTab === "overview" && (
        <OverviewTab onNavigateTab={setActiveTab} />
      )}
      {activeTab === "leads" && (
        <LeadsTab
          onConvertLead={setConvertLead}
          onInspectTenant={handleInspectTenant}
        />
      )}
      {activeTab === "tenants" && (
        <TenantsTab
          initialSelectedTenantId={inspectTenantId}
          onClearInitialSelected={() => setInspectTenantId(null)}
        />
      )}
      {activeTab === "billing" && <BillingTab />}
      {activeTab === "catalog" && <CatalogFlagsTab />}
      {activeTab === "staff" && <StaffTab />}
      {activeTab === "audit" && <AuditLogTab />}
    </SuperadminShell>
  );
}

export function SuperadminApp() {
  return (
    <SuperadminProvider>
      <SuperadminGate />
    </SuperadminProvider>
  );
}

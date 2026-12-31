"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ApiClientError, apiRequest } from "@/lib/api/client";
import type {
  AdminRole,
  AdminUser,
  AuditLogEntry,
  BusinessTypeEngineMap,
  CreateTenantInput,
  DemoLead,
  FeatureFlag,
  LeadStatus,
  PaymentMode,
  PaymentRecord,
  PlanTier,
  SuperadminState,
  TenantRecord,
  TenantStatus,
  TierFeatureMatrix,
} from "../types";

interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
}

interface RecordPaymentInput {
  tenantId: string;
  amount: number;
  mode: PaymentMode;
  extendDays: number;
  periodLabel: string;
  notes: string;
}

interface CreateTenantWithCredentials extends CreateTenantInput {
  manualPassword?: string | null;
}

interface CreateTenantApiResult {
  tenant: TenantRecord;
  credentials: {
    email: string;
    temporaryPassword: string;
    domain: string;
    websiteUrl: string;
    adminUrl: string;
  };
}

interface SuperadminContextValue {
  hydrated: boolean;
  loadingData: boolean;
  session: SessionUser | null;
  state: SuperadminState;
  isSuperuser: boolean;
  toast: string | null;
  dismissToast: () => void;
  login: (
    email: string,
    password: string
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  logout: () => Promise<void>;
  refreshData: () => Promise<void>;
  resetDemoData: () => void;
  createTenant: (
    input: CreateTenantWithCredentials
  ) => Promise<CreateTenantApiResult>;
  updateTenantStatus: (tenantId: string, status: TenantStatus) => Promise<void>;
  updateTenantPlan: (tenantId: string, planTier: PlanTier) => Promise<void>;
  updateTenantNotes: (tenantId: string, notes: string) => Promise<void>;
  toggleTenantFlaggedContent: (tenantId: string) => Promise<void>;
  updateLead: (
    leadId: string,
    patch: {
      status?: LeadStatus;
      notes?: string;
      followUpOn?: string | null;
      convertedTenantId?: string | null;
    }
  ) => Promise<boolean>;
  deleteLead: (leadId: string) => Promise<boolean>;
  setTenantFeatureOverride: (
    tenantId: string,
    featureKey: string,
    value: boolean | null
  ) => Promise<void>;
  saveTenantChanges: (
    tenantId: string,
    patch: {
      status?: TenantStatus;
      planTier?: PlanTier;
      internalNotes?: string;
      flaggedContent?: boolean;
    },
    overrides: Array<{ featureKey: string; enabled: boolean | null }>,
    label?: string
  ) => Promise<boolean>;
  toggleTierFeature: (tier: PlanTier, featureKey: string) => Promise<void>;
  saveTierFeatures: (
    changes: Array<{ planTier: PlanTier; featureKey: string; enabled: boolean }>
  ) => Promise<boolean>;
  recordPayment: (input: RecordPaymentInput) => Promise<void>;
  impersonateTenant: (
    tenant: TenantRecord,
    reason: string
  ) => Promise<string | null>;
  addStaffMember: (
    name: string,
    email: string,
    role: AdminRole
  ) => Promise<{ temporaryPassword: string } | null>;
  toggleStaffActive: (staffId: string) => Promise<void>;
  isFeatureEnabledForTenant: (tenant: TenantRecord, featureKey: string) => boolean;
}

const EMPTY_STATE: SuperadminState = {
  tenants: [],
  leads: [],
  payments: [],
  staff: [],
  features: [],
  businessTypes: [],
  tierFeatures: { normal: {}, pro: {}, super: {} },
  auditLog: [],
};

const SuperadminContext = createContext<SuperadminContextValue | null>(null);

export function SuperadminProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [state, setState] = useState<SuperadminState>(EMPTY_STATE);
  const [session, setSession] = useState<SessionUser | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loadAllData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [
        tenantsRes,
        leadsRes,
        paymentsRes,
        staffRes,
        catalogRes,
        auditRes,
      ] = await Promise.all([
        apiRequest<TenantRecord[]>("/api/admin/tenants?pageSize=100"),
        apiRequest<DemoLead[]>("/api/admin/leads"),
        apiRequest<PaymentRecord[]>("/api/admin/payments"),
        apiRequest<
          Array<{
            id: string;
            name: string;
            email: string;
            role: AdminRole;
            active: boolean;
            lastLoginAt: string | null;
          }>
        >("/api/admin/staff"),
        apiRequest<{
          features: FeatureFlag[];
          businessTypes: BusinessTypeEngineMap[];
          tierFeatures: TierFeatureMatrix;
        }>("/api/public/catalog"),
        apiRequest<AuditLogEntry[]>("/api/admin/audit-log?pageSize=100"),
      ]);

      setState({
        tenants: tenantsRes.data,
        leads: leadsRes.data,
        payments: paymentsRes.data,
        staff: staffRes.data.map<AdminUser>((u) => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          active: u.active,
          lastLoginAt: u.lastLoginAt ?? "",
        })),
        features: catalogRes.data.features,
        businessTypes: catalogRes.data.businessTypes,
        tierFeatures: catalogRes.data.tierFeatures,
        auditLog: auditRes.data,
      });
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        setSession(null);
        setState(EMPTY_STATE);
        return;
      }
      showToast(
        err instanceof Error ? err.message : "Failed to load admin data."
      );
    } finally {
      setLoadingData(false);
    }
  }, [showToast]);

  // Verify real authenticated session on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest<{
          user: {
            id: string;
            name: string;
            email: string;
            role: string;
          };
        }>("/api/auth/me");
        const u = res.data.user;
        if (
          active &&
          (u.role === "superuser" || u.role === "support")
        ) {
          setSession({
            id: u.id,
            name: u.name,
            email: u.email,
            role: u.role,
          });
          await loadAllData();
        }
      } catch {
        // Not signed in — show login screen
      } finally {
        if (active) setHydrated(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [loadAllData]);

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const res = await apiRequest<{
          user: { id: string; name: string; email: string; role: AdminRole };
        }>("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password,
            scope: "admin",
          }),
        });
        setSession(res.data.user);
        await loadAllData();
        return { ok: true as const };
      } catch (err) {
        return {
          ok: false as const,
          error:
            err instanceof ApiClientError
              ? err.message
              : "Invalid email or password.",
        };
      }
    },
    [loadAllData]
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } finally {
      setSession(null);
      setState(EMPTY_STATE);
    }
  }, []);

  const refreshData = useCallback(async () => {
    await loadAllData();
    showToast("Data refreshed");
  }, [loadAllData, showToast]);

  const resetDemoData = useCallback(() => {
    void refreshData();
  }, [refreshData]);

  const createTenant = useCallback(
    async (input: CreateTenantWithCredentials): Promise<CreateTenantApiResult> => {
      const res = await apiRequest<CreateTenantApiResult>("/api/admin/tenants", {
        method: "POST",
        body: JSON.stringify(input),
      });
      await loadAllData();
      showToast(
        `Created ${res.data.tenant.businessName} (${res.data.credentials.domain})`
      );
      return res.data;
    },
    [loadAllData, showToast]
  );

  const patchTenant = useCallback(
    async (tenantId: string, body: Record<string, unknown>, msg: string) => {
      try {
        await apiRequest<TenantRecord>(`/api/admin/tenants/${tenantId}`, {
          method: "PATCH",
          body: JSON.stringify(body),
        });
        await loadAllData();
        showToast(msg);
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Update failed.");
      }
    },
    [loadAllData, showToast]
  );

  const updateTenantStatus = useCallback(
    (tenantId: string, status: TenantStatus) =>
      patchTenant(tenantId, { status }, `Tenant status updated to ${status}`),
    [patchTenant]
  );

  const updateTenantPlan = useCallback(
    (tenantId: string, planTier: PlanTier) =>
      patchTenant(tenantId, { planTier }, `Plan changed to ${planTier}`),
    [patchTenant]
  );

  const updateTenantNotes = useCallback(
    (tenantId: string, internalNotes: string) =>
      patchTenant(tenantId, { internalNotes }, "Internal notes saved"),
    [patchTenant]
  );

  const toggleTenantFlaggedContent = useCallback(
    async (tenantId: string) => {
      const current = state.tenants.find((t) => t.id === tenantId);
      if (!current) return;
      const nextFlagged = !current.flaggedContent;
      await patchTenant(
        tenantId,
        { flaggedContent: nextFlagged },
        nextFlagged
          ? "Tenant flagged for moderation"
          : "Moderation flag cleared"
      );
    },
    [patchTenant, state.tenants]
  );

  const updateLead = useCallback(
    async (
      leadId: string,
      patch: {
        status?: LeadStatus;
        notes?: string;
        followUpOn?: string | null;
        convertedTenantId?: string | null;
      }
    ): Promise<boolean> => {
      try {
        await apiRequest<DemoLead>(`/api/admin/leads/${leadId}`, {
          method: "PATCH",
          body: JSON.stringify(patch),
        });
        await loadAllData();
        showToast(
          patch.status ? `Lead marked ${patch.status}` : "Lead updated"
        );
        return true;
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Failed to update lead."
        );
        return false;
      }
    },
    [loadAllData, showToast]
  );

  const deleteLead = useCallback(
    async (leadId: string): Promise<boolean> => {
      try {
        await apiRequest(`/api/admin/leads/${leadId}`, { method: "DELETE" });
        await loadAllData();
        showToast("Lead removed");
        return true;
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Failed to delete lead."
        );
        return false;
      }
    },
    [loadAllData, showToast]
  );

  const setTenantFeatureOverride = useCallback(
    async (tenantId: string, featureKey: string, value: boolean | null) => {
      try {
        await apiRequest(`/api/admin/tenants/${tenantId}/overrides`, {
          method: "PUT",
          body: JSON.stringify({ featureKey, enabled: value }),
        });
        await loadAllData();
        showToast("Feature override saved");
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Failed to save feature override."
        );
      }
    },
    [loadAllData, showToast]
  );

  const saveTenantChanges = useCallback(
    async (
      tenantId: string,
      patch: {
        status?: TenantStatus;
        planTier?: PlanTier;
        internalNotes?: string;
        flaggedContent?: boolean;
      },
      overrides: Array<{ featureKey: string; enabled: boolean | null }>,
      label = "tenant"
    ): Promise<boolean> => {
      try {
        if (Object.keys(patch).length > 0) {
          await apiRequest(`/api/admin/tenants/${tenantId}`, {
            method: "PATCH",
            body: JSON.stringify(patch),
          });
        }
        for (const ov of overrides) {
          await apiRequest(`/api/admin/tenants/${tenantId}/overrides`, {
            method: "PUT",
            body: JSON.stringify(ov),
          });
        }
        await loadAllData();
        const total = Object.keys(patch).length + overrides.length;
        showToast(
          total === 1
            ? `Saved 1 change for ${label}`
            : `Saved ${total} changes for ${label}`
        );
        return true;
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Failed to save tenant changes."
        );
        return false;
      }
    },
    [loadAllData, showToast]
  );

  const toggleTierFeature = useCallback(
    async (tier: PlanTier, featureKey: string) => {
      const current = Boolean(state.tierFeatures[tier]?.[featureKey]);
      try {
        const res = await apiRequest<{ tierFeatures: TierFeatureMatrix }>(
          "/api/admin/catalog/tier-features",
          {
            method: "PUT",
            body: JSON.stringify({
              planTier: tier,
              featureKey,
              enabled: !current,
            }),
          }
        );
        setState((prev) => ({ ...prev, tierFeatures: res.data.tierFeatures }));
        showToast(`Updated ${tier} tier feature`);
        void loadAllData();
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Failed to update tier feature."
        );
      }
    },
    [loadAllData, showToast, state.tierFeatures]
  );

  const saveTierFeatures = useCallback(
    async (
      changes: Array<{ planTier: PlanTier; featureKey: string; enabled: boolean }>
    ): Promise<boolean> => {
      if (changes.length === 0) return true;
      try {
        let latestMatrix: TierFeatureMatrix | null = null;
        for (const ch of changes) {
          const res = await apiRequest<{ tierFeatures: TierFeatureMatrix }>(
            "/api/admin/catalog/tier-features",
            {
              method: "PUT",
              body: JSON.stringify(ch),
            }
          );
          latestMatrix = res.data.tierFeatures;
        }
        if (latestMatrix) {
          setState((prev) => ({ ...prev, tierFeatures: latestMatrix! }));
        }
        showToast(
          changes.length === 1
            ? "Saved 1 feature flag change"
            : `Saved ${changes.length} feature flag changes`
        );
        void loadAllData();
        return true;
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Failed to save feature flags."
        );
        return false;
      }
    },
    [loadAllData, showToast]
  );

  const recordPayment = useCallback(
    async (input: RecordPaymentInput) => {
      try {
        await apiRequest("/api/admin/payments", {
          method: "POST",
          body: JSON.stringify({
            tenantId: input.tenantId,
            amountInr: input.amount,
            mode: input.mode,
            extendDays: input.extendDays,
            periodLabel: input.periodLabel,
            notes: input.notes,
          }),
        });
        await loadAllData();
        showToast(`Payment recorded (+${input.periodLabel})`);
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Failed to record payment."
        );
      }
    },
    [loadAllData, showToast]
  );

  const impersonateTenant = useCallback(
    async (tenant: TenantRecord, reason: string): Promise<string | null> => {
      try {
        const res = await apiRequest<{ auditId: string; targetUrl: string }>(
          `/api/admin/tenants/${tenant.id}/impersonate`,
          {
            method: "POST",
            body: JSON.stringify({ reason: reason.trim() || "Support review" }),
          }
        );
        void loadAllData();
        showToast(`Audit logged: opened ${tenant.businessName}`);
        return res.data.targetUrl;
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Failed to log impersonation."
        );
        return null;
      }
    },
    [loadAllData, showToast]
  );

  const addStaffMember = useCallback(
    async (
      name: string,
      email: string,
      role: AdminRole
    ): Promise<{ temporaryPassword: string } | null> => {
      try {
        const res = await apiRequest<{
          member: { id: string; name: string };
          temporaryPassword: string;
        }>("/api/admin/staff", {
          method: "POST",
          body: JSON.stringify({ name, email, role }),
        });
        await loadAllData();
        showToast(`Added ${res.data.member.name}`);
        return { temporaryPassword: res.data.temporaryPassword };
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Failed to add staff member."
        );
        return null;
      }
    },
    [loadAllData, showToast]
  );

  const toggleStaffActive = useCallback(
    async (staffId: string) => {
      const target = state.staff.find((u) => u.id === staffId);
      if (!target || target.id === session?.id) return;
      try {
        await apiRequest(`/api/admin/staff/${staffId}`, {
          method: "PATCH",
          body: JSON.stringify({ active: !target.active }),
        });
        await loadAllData();
        showToast("Staff account status updated");
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Failed to update staff status."
        );
      }
    },
    [loadAllData, session, showToast, state.staff]
  );

  const isFeatureEnabledForTenant = useCallback(
    (tenant: TenantRecord, featureKey: string) => {
      if (featureKey in tenant.featureOverrides) {
        return Boolean(tenant.featureOverrides[featureKey]);
      }
      return Boolean(state.tierFeatures[tenant.planTier]?.[featureKey]);
    },
    [state.tierFeatures]
  );

  const value = useMemo<SuperadminContextValue>(
    () => ({
      hydrated,
      loadingData,
      session,
      state,
      isSuperuser: session?.role === "superuser",
      toast,
      dismissToast,
      login,
      logout,
      refreshData,
      resetDemoData,
      createTenant,
      updateTenantStatus,
      updateTenantPlan,
      updateTenantNotes,
      toggleTenantFlaggedContent,
      updateLead,
      deleteLead,
      setTenantFeatureOverride,
      saveTenantChanges,
      toggleTierFeature,
      saveTierFeatures,
      recordPayment,
      impersonateTenant,
      addStaffMember,
      toggleStaffActive,
      isFeatureEnabledForTenant,
    }),
    [
      hydrated,
      loadingData,
      session,
      state,
      toast,
      dismissToast,
      login,
      logout,
      refreshData,
      resetDemoData,
      createTenant,
      updateTenantStatus,
      updateTenantPlan,
      updateTenantNotes,
      toggleTenantFlaggedContent,
      updateLead,
      deleteLead,
      setTenantFeatureOverride,
      saveTenantChanges,
      toggleTierFeature,
      saveTierFeatures,
      recordPayment,
      impersonateTenant,
      addStaffMember,
      toggleStaffActive,
      isFeatureEnabledForTenant,
    ]
  );

  return (
    <SuperadminContext.Provider value={value}>
      {children}
    </SuperadminContext.Provider>
  );
}

export function useSuperadmin(): SuperadminContextValue {
  const ctx = useContext(SuperadminContext);
  if (!ctx) {
    throw new Error("useSuperadmin must be used inside SuperadminProvider");
  }
  return ctx;
}

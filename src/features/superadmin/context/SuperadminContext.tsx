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
import {
  readStorageJson,
  removeStorageKey,
  writeStorageJson,
} from "@/lib/storage";
import { createInitialSuperadminState } from "../data/mock-superadmin";
import type {
  AdminRole,
  AdminUser,
  AuditLogEntry,
  CreateTenantInput,
  PaymentMode,
  PlanTier,
  SuperadminState,
  TenantRecord,
  TenantStatus,
} from "../types";

const STATE_STORAGE_KEY = "elite_superadmin_state_v1";
const SESSION_STORAGE_KEY = "elite_superadmin_session_v1";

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

interface SuperadminContextValue {
  hydrated: boolean;
  session: SessionUser | null;
  state: SuperadminState;
  isSuperuser: boolean;
  toast: string | null;
  dismissToast: () => void;
  login: (
    email: string,
    password: string
  ) => { ok: true } | { ok: false; error: string };
  logout: () => void;
  resetDemoData: () => void;
  createTenant: (input: CreateTenantInput) => TenantRecord;
  updateTenantStatus: (tenantId: string, status: TenantStatus) => void;
  updateTenantPlan: (tenantId: string, planTier: PlanTier) => void;
  updateTenantNotes: (tenantId: string, notes: string) => void;
  toggleTenantFlaggedContent: (tenantId: string) => void;
  setTenantFeatureOverride: (
    tenantId: string,
    featureKey: string,
    value: boolean | null
  ) => void;
  toggleTierFeature: (tier: PlanTier, featureKey: string) => void;
  recordPayment: (input: RecordPaymentInput) => void;
  impersonateTenant: (tenant: TenantRecord, reason: string) => void;
  addStaffMember: (name: string, email: string, role: AdminRole) => void;
  toggleStaffActive: (staffId: string) => void;
  isFeatureEnabledForTenant: (tenant: TenantRecord, featureKey: string) => boolean;
}

const SuperadminContext = createContext<SuperadminContextValue | null>(null);

function addDaysToIsoDate(baseDateStr: string, days: number): string {
  const today = new Date();
  const base = new Date(`${baseDateStr}T00:00:00`);
  const anchor =
    Number.isNaN(base.getTime()) || base < today ? today : base;
  const next = new Date(anchor);
  next.setDate(next.getDate() + days);
  return next.toISOString().slice(0, 10);
}

export function SuperadminProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<SuperadminState>(() =>
    createInitialSuperadminState()
  );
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
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Hydrate safely from versioned localStorage on mount.
  useEffect(() => {
    const storedState = readStorageJson<SuperadminState | null>(
      STATE_STORAGE_KEY,
      null
    );
    if (storedState && Array.isArray(storedState.tenants)) {
      setState(storedState);
    }

    const storedSession = readStorageJson<SessionUser | null>(
      SESSION_STORAGE_KEY,
      null
    );
    if (storedSession && storedSession.email && storedSession.role) {
      setSession(storedSession);
    }

    setHydrated(true);
  }, []);

  // Persist demo state mutations locally so reloads preserve changes.
  useEffect(() => {
    if (!hydrated) return;
    writeStorageJson(STATE_STORAGE_KEY, state);
  }, [hydrated, state]);

  const appendAudit = useCallback(
    (
      prev: SuperadminState,
      entry: Omit<AuditLogEntry, "id" | "actorName" | "actorRole" | "timestamp">
    ): AuditLogEntry[] => {
      const next: AuditLogEntry = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        actorName: session?.name ?? "Unknown admin",
        actorRole: session?.role ?? "support",
        timestamp: new Date().toISOString(),
        ...entry,
      };
      return [next, ...prev.auditLog];
    },
    [session]
  );

  const login = useCallback(
    (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      const matched = state.staff.find(
        (user) =>
          user.active &&
          user.email.toLowerCase() === normalized &&
          user.password === password
      );

      if (!matched) {
        return {
          ok: false as const,
          error: "Invalid email or password. Use the demo credentials below.",
        };
      }

      const nextSession: SessionUser = {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        role: matched.role,
      };
      setSession(nextSession);
      writeStorageJson(SESSION_STORAGE_KEY, nextSession);

      setState((prev) => ({
        ...prev,
        staff: prev.staff.map((u) =>
          u.id === matched.id
            ? { ...u, lastLoginAt: new Date().toISOString() }
            : u
        ),
        auditLog: [
          {
            id: `aud-${Date.now()}`,
            actorName: matched.name,
            actorRole: matched.role,
            tenantId: null,
            tenantLabel: "Platform",
            action: "Admin signed in",
            metadata: `Signed in via ${matched.role} role (demo session).`,
            timestamp: new Date().toISOString(),
          },
          ...prev.auditLog,
        ],
      }));

      return { ok: true as const };
    },
    [state.staff]
  );

  const logout = useCallback(() => {
    setSession(null);
    removeStorageKey(SESSION_STORAGE_KEY);
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialSuperadminState();
    setState(fresh);
    writeStorageJson(STATE_STORAGE_KEY, fresh);
    showToast("Demo data reset to defaults");
  }, [showToast]);

  const createTenant = useCallback(
    (input: CreateTenantInput): TenantRecord => {
      const storageLimitMb =
        input.planTier === "super"
          ? 1000
          : input.planTier === "pro"
            ? 500
            : 250;

      const todayStr = new Date().toISOString().slice(0, 10);
      const newTenant: TenantRecord = {
        id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        subdomain: input.subdomain.trim().toLowerCase(),
        businessName: input.businessName.trim(),
        ownerName: input.ownerName.trim(),
        ownerEmail: input.ownerEmail.trim().toLowerCase(),
        ownerPhone: input.ownerPhone.trim(),
        businessType: input.businessType,
        themeSlug: input.themeSlug,
        planTier: input.planTier,
        status: input.status,
        isDemo: false,
        trialEndsOn: input.status === "trial" ? input.expiryDate : null,
        createdAt: todayStr,
        internalNotes: input.internalNotes.trim(),
        flaggedContent: false,
        mustChangePassword: true,
        credentialMode: input.credentialMode,
        billing: {
          subscriptionEndsOn: input.expiryDate,
          lastPaymentDate: null,
          lastAmount: null,
          paymentMode: null,
          notes:
            input.status === "trial"
              ? `Trial created until ${input.expiryDate}.`
              : "Created with active status.",
        },
        usage: {
          storageUsedMb: 0,
          storageLimitMb,
          enquiriesCount: 0,
          lastLoginAt: null,
        },
        featureOverrides: {},
      };

      setState((prev) => ({
        ...prev,
        tenants: [newTenant, ...prev.tenants],
        auditLog: appendAudit(prev, {
          tenantId: newTenant.id,
          tenantLabel: `${newTenant.businessName} (${newTenant.subdomain})`,
          action: "Tenant created",
          metadata: `Type: ${newTenant.businessType} · Theme: ${newTenant.themeSlug} · Tier: ${newTenant.planTier} · Status: ${newTenant.status} · Auth: ${newTenant.credentialMode}.`,
        }),
      }));

      showToast(`Created ${newTenant.businessName} (${newTenant.subdomain}.elite.com)`);
      return newTenant;
    },
    [appendAudit, showToast]
  );

  const updateTenantStatus = useCallback(
    (tenantId: string, status: TenantStatus) => {
      setState((prev) => {
        const tenant = prev.tenants.find((t) => t.id === tenantId);
        if (!tenant) return prev;
        return {
          ...prev,
          tenants: prev.tenants.map((t) =>
            t.id === tenantId ? { ...t, status } : t
          ),
          auditLog: appendAudit(prev, {
            tenantId,
            tenantLabel: `${tenant.businessName} (${tenant.subdomain})`,
            action: `Status changed to ${status}`,
            metadata:
              status === "inactive"
                ? "Tenant site suspended (serves HTTP 503)."
                : `Previous status: ${tenant.status}.`,
          }),
        };
      });
      showToast(`Tenant status updated to ${status}`);
    },
    [appendAudit, showToast]
  );

  const updateTenantPlan = useCallback(
    (tenantId: string, planTier: PlanTier) => {
      setState((prev) => {
        const tenant = prev.tenants.find((t) => t.id === tenantId);
        if (!tenant) return prev;
        return {
          ...prev,
          tenants: prev.tenants.map((t) =>
            t.id === tenantId ? { ...t, planTier } : t
          ),
          auditLog: appendAudit(prev, {
            tenantId,
            tenantLabel: `${tenant.businessName} (${tenant.subdomain})`,
            action: `Plan updated to ${planTier}`,
            metadata: `Previous tier: ${tenant.planTier}.`,
          }),
        };
      });
      showToast(`Plan changed to ${planTier}`);
    },
    [appendAudit, showToast]
  );

  const updateTenantNotes = useCallback(
    (tenantId: string, notes: string) => {
      setState((prev) => ({
        ...prev,
        tenants: prev.tenants.map((t) =>
          t.id === tenantId ? { ...t, internalNotes: notes } : t
        ),
      }));
      showToast("Internal notes saved");
    },
    [showToast]
  );

  const toggleTenantFlaggedContent = useCallback(
    (tenantId: string) => {
      let nextLabel = "Content flag updated";
      setState((prev) => {
        const tenant = prev.tenants.find((t) => t.id === tenantId);
        if (!tenant) return prev;
        const nextFlagged = !tenant.flaggedContent;
        nextLabel = nextFlagged
          ? "Tenant flagged for moderation"
          : "Moderation flag cleared";
        return {
          ...prev,
          tenants: prev.tenants.map((t) =>
            t.id === tenantId ? { ...t, flaggedContent: nextFlagged } : t
          ),
          auditLog: appendAudit(prev, {
            tenantId,
            tenantLabel: `${tenant.businessName} (${tenant.subdomain})`,
            action: nextFlagged
              ? "Content flagged for takedown"
              : "Content flag cleared",
            metadata: nextFlagged
              ? "Marked for moderation review."
              : "Verified and cleared by admin.",
          }),
        };
      });
      showToast(nextLabel);
    },
    [appendAudit, showToast]
  );

  const setTenantFeatureOverride = useCallback(
    (tenantId: string, featureKey: string, value: boolean | null) => {
      setState((prev) => {
        const tenant = prev.tenants.find((t) => t.id === tenantId);
        if (!tenant) return prev;
        const nextOverrides = { ...tenant.featureOverrides };
        if (value === null) {
          delete nextOverrides[featureKey];
        } else {
          nextOverrides[featureKey] = value;
        }
        return {
          ...prev,
          tenants: prev.tenants.map((t) =>
            t.id === tenantId ? { ...t, featureOverrides: nextOverrides } : t
          ),
          auditLog: appendAudit(prev, {
            tenantId,
            tenantLabel: `${tenant.businessName} (${tenant.subdomain})`,
            action: "Feature override updated",
            metadata:
              value === null
                ? `Reset ${featureKey} to tier default.`
                : `Set ${featureKey} to ${value ? "enabled" : "disabled"}.`,
          }),
        };
      });
      showToast("Feature override saved");
    },
    [appendAudit, showToast]
  );

  const toggleTierFeature = useCallback(
    (tier: PlanTier, featureKey: string) => {
      setState((prev) => {
        const current = Boolean(prev.tierFeatures[tier]?.[featureKey]);
        const nextVal = !current;
        return {
          ...prev,
          tierFeatures: {
            ...prev.tierFeatures,
            [tier]: {
              ...prev.tierFeatures[tier],
              [featureKey]: nextVal,
            },
          },
          auditLog: appendAudit(prev, {
            tenantId: null,
            tenantLabel: `Tier: ${tier}`,
            action: "Tier feature flag updated",
            metadata: `${featureKey} set to ${nextVal ? "ON" : "OFF"} for ${tier} tier.`,
          }),
        };
      });
      showToast(`Updated ${tier} tier feature`);
    },
    [appendAudit, showToast]
  );

  const recordPayment = useCallback(
    (input: RecordPaymentInput) => {
      setState((prev) => {
        const tenant = prev.tenants.find((t) => t.id === input.tenantId);
        if (!tenant) return prev;
        const todayStr = new Date().toISOString().slice(0, 10);
        const nextEndDate = addDaysToIsoDate(
          tenant.billing.subscriptionEndsOn,
          input.extendDays
        );

        return {
          ...prev,
          tenants: prev.tenants.map((t) =>
            t.id === input.tenantId
              ? {
                  ...t,
                  status: "active",
                  trialEndsOn: null,
                  billing: {
                    subscriptionEndsOn: nextEndDate,
                    lastPaymentDate: todayStr,
                    lastAmount: input.amount,
                    paymentMode: input.mode,
                    notes: input.notes || t.billing.notes,
                  },
                }
              : t
          ),
          payments: [
            {
              id: `pay-${Date.now()}`,
              tenantId: tenant.id,
              businessName: tenant.businessName,
              subdomain: tenant.subdomain,
              amount: input.amount,
              mode: input.mode,
              periodLabel: input.periodLabel,
              paidAt: todayStr,
              recordedBy: session?.name ?? "Admin",
              notes: input.notes,
            },
            ...prev.payments,
          ],
          auditLog: appendAudit(prev, {
            tenantId: tenant.id,
            tenantLabel: `${tenant.businessName} (${tenant.subdomain})`,
            action: "Payment recorded",
            metadata: `₹${input.amount.toLocaleString("en-IN")} via ${input.mode} (+${input.periodLabel}, until ${nextEndDate}).`,
          }),
        };
      });
      showToast(`Payment recorded (+${input.periodLabel})`);
    },
    [appendAudit, session, showToast]
  );

  const impersonateTenant = useCallback(
    (tenant: TenantRecord, reason: string) => {
      setState((prev) => ({
        ...prev,
        auditLog: appendAudit(prev, {
          tenantId: tenant.id,
          tenantLabel: `${tenant.businessName} (${tenant.subdomain})`,
          action: "Logged in as tenant",
          metadata: reason.trim() || "Support impersonation preview opened.",
        }),
      }));
      showToast(`Audit logged: opened ${tenant.businessName}`);
    },
    [appendAudit, showToast]
  );

  const addStaffMember = useCallback(
    (name: string, email: string, role: AdminRole) => {
      const nextUser: AdminUser = {
        id: `usr-${Date.now()}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: "TempPassword@1",
        role,
        active: true,
        lastLoginAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        staff: [...prev.staff, nextUser],
        auditLog: appendAudit(prev, {
          tenantId: null,
          tenantLabel: "Platform Staff",
          action: "Staff account added",
          metadata: `${nextUser.name} (${nextUser.email}) assigned ${role} role.`,
        }),
      }));
      showToast(`Added ${nextUser.name}`);
    },
    [appendAudit, showToast]
  );

  const toggleStaffActive = useCallback(
    (staffId: string) => {
      setState((prev) => {
        const target = prev.staff.find((u) => u.id === staffId);
        if (!target || target.id === session?.id) return prev;
        const nextActive = !target.active;
        return {
          ...prev,
          staff: prev.staff.map((u) =>
            u.id === staffId ? { ...u, active: nextActive } : u
          ),
          auditLog: appendAudit(prev, {
            tenantId: null,
            tenantLabel: "Platform Staff",
            action: nextActive ? "Staff account reactivated" : "Staff account disabled",
            metadata: `${target.name} (${target.email}).`,
          }),
        };
      });
      showToast("Staff account status updated");
    },
    [appendAudit, session, showToast]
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
      session,
      state,
      isSuperuser: session?.role === "superuser",
      toast,
      dismissToast,
      login,
      logout,
      resetDemoData,
      createTenant,
      updateTenantStatus,
      updateTenantPlan,
      updateTenantNotes,
      toggleTenantFlaggedContent,
      setTenantFeatureOverride,
      toggleTierFeature,
      recordPayment,
      impersonateTenant,
      addStaffMember,
      toggleStaffActive,
      isFeatureEnabledForTenant,
    }),
    [
      hydrated,
      session,
      state,
      toast,
      dismissToast,
      login,
      logout,
      resetDemoData,
      createTenant,
      updateTenantStatus,
      updateTenantPlan,
      updateTenantNotes,
      toggleTenantFlaggedContent,
      setTenantFeatureOverride,
      toggleTierFeature,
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

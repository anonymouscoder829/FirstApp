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
import { getTemplate, templatesByCategory } from "@/templates";
import type { BusinessCategory, TemplateConfig } from "@/types/template";
import { createInitialTenantWorkspaces } from "../data/mock-tenant-admin";
import type { TenantWorkspaceData } from "../types";

const STATE_KEY = "elite_tenant_admin_state_v1";
const SESSION_KEY = "elite_tenant_admin_session_v1";

interface TenantAdminContextValue {
  hydrated: boolean;
  activeCategory: BusinessCategory | null;
  workspace: TenantWorkspaceData | null;
  template: TemplateConfig | null;
  workspaces: Record<BusinessCategory, TenantWorkspaceData>;
  toast: string | null;
  dismissToast: () => void;
  showToast: (message: string) => void;
  loginByEmail: (
    email: string,
    password: string
  ) => { ok: true } | { ok: false; error: string };
  loginAsDemoCategory: (category: BusinessCategory) => void;
  logout: () => void;
  switchDemoCategory: (category: BusinessCategory) => void;
  switchPreviewTheme: (themeSlug: string) => void;
  updateWorkspace: (
    updater: (prev: TenantWorkspaceData) => TenantWorkspaceData,
    toastMessage?: string
  ) => void;
  resetDemoData: () => void;
  hasFeature: (key: "google_reviews" | "whatsapp_share" | "extra_branches") => boolean;
}

const TenantAdminContext = createContext<TenantAdminContextValue | null>(null);

export function TenantAdminProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [workspaces, setWorkspaces] = useState<
    Record<BusinessCategory, TenantWorkspaceData>
  >(() => createInitialTenantWorkspaces());
  const [activeCategory, setActiveCategory] =
    useState<BusinessCategory | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Safe hydration from versioned localStorage + optional ?tenant= query.
  useEffect(() => {
    const stored = readStorageJson<Record<
      BusinessCategory,
      TenantWorkspaceData
    > | null>(STATE_KEY, null);
    if (stored?.bakery && stored?.gym && stored?.salon) {
      setWorkspaces(stored);
    }

    const params = new URLSearchParams(window.location.search);
    const tenantParam = params.get("tenant")?.toLowerCase();
    const typeParam = params.get("type")?.toLowerCase();
    const themeParam = params.get("theme")?.toLowerCase();

    let resolvedCategory: BusinessCategory | null = null;
    if (
      typeParam === "bakery" ||
      typeParam === "gym" ||
      typeParam === "salon"
    ) {
      resolvedCategory = typeParam;
    } else if (tenantParam === "hk" || tenantParam === "bakery") {
      resolvedCategory = "bakery";
    } else if (tenantParam === "ironfit" || tenantParam === "gym") {
      resolvedCategory = "gym";
    } else if (tenantParam === "lumi" || tenantParam === "salon") {
      resolvedCategory = "salon";
    } else {
      const savedCategory = readStorageJson<BusinessCategory | null>(
        SESSION_KEY,
        null
      );
      if (
        savedCategory === "bakery" ||
        savedCategory === "gym" ||
        savedCategory === "salon"
      ) {
        resolvedCategory = savedCategory;
      }
    }

    if (resolvedCategory) {
      setActiveCategory(resolvedCategory);
      if (
        themeParam &&
        templatesByCategory[resolvedCategory].some((t) => t.slug === themeParam)
      ) {
        const cat = resolvedCategory;
        setWorkspaces((prev) => ({
          ...prev,
          [cat]: { ...prev[cat], themeSlug: themeParam },
        }));
      }
    }

    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeStorageJson(STATE_KEY, workspaces);
  }, [hydrated, workspaces]);

  const workspace = activeCategory ? workspaces[activeCategory] : null;

  const template = useMemo(() => {
    if (!workspace) return null;
    return (
      getTemplate(workspace.businessType, workspace.themeSlug) ??
      templatesByCategory[workspace.businessType][0]
    );
  }, [workspace]);

  const loginByEmail = useCallback(
    (email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      const entries = Object.values(workspaces);
      const match = entries.find(
        (w) => w.email.toLowerCase() === normalized && w.password === password
      );
      if (!match) {
        return {
          ok: false as const,
          error: "Invalid login. Pick one of the demo shops below.",
        };
      }
      setActiveCategory(match.businessType);
      writeStorageJson(SESSION_KEY, match.businessType);
      return { ok: true as const };
    },
    [workspaces]
  );

  const loginAsDemoCategory = useCallback((category: BusinessCategory) => {
    setActiveCategory(category);
    writeStorageJson(SESSION_KEY, category);
  }, []);

  const logout = useCallback(() => {
    setActiveCategory(null);
    removeStorageKey(SESSION_KEY);
  }, []);

  const switchDemoCategory = useCallback(
    (category: BusinessCategory) => {
      setActiveCategory(category);
      writeStorageJson(SESSION_KEY, category);
      showToast(`Switched preview to ${workspaces[category].businessName}`);
    },
    [showToast, workspaces]
  );

  const updateWorkspace = useCallback(
    (
      updater: (prev: TenantWorkspaceData) => TenantWorkspaceData,
      toastMessage?: string
    ) => {
      if (!activeCategory) return;
      setWorkspaces((prev) => ({
        ...prev,
        [activeCategory]: updater(prev[activeCategory]),
      }));
      if (toastMessage) showToast(toastMessage);
    },
    [activeCategory, showToast]
  );

  const switchPreviewTheme = useCallback(
    (themeSlug: string) => {
      updateWorkspace(
        (prev) => ({ ...prev, themeSlug }),
        "Theme preview updated"
      );
    },
    [updateWorkspace]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialTenantWorkspaces();
    setWorkspaces(fresh);
    writeStorageJson(STATE_KEY, fresh);
    showToast("Demo data restored");
  }, [showToast]);

  const hasFeature = useCallback(
    (key: "google_reviews" | "whatsapp_share" | "extra_branches") => {
      if (!workspace) return false;
      if (workspace.planTier === "super" || workspace.planTier === "pro") {
        return true;
      }
      return false;
    },
    [workspace]
  );

  const value = useMemo<TenantAdminContextValue>(
    () => ({
      hydrated,
      activeCategory,
      workspace,
      template,
      workspaces,
      toast,
      dismissToast,
      showToast,
      loginByEmail,
      loginAsDemoCategory,
      logout,
      switchDemoCategory,
      switchPreviewTheme,
      updateWorkspace,
      resetDemoData,
      hasFeature,
    }),
    [
      hydrated,
      activeCategory,
      workspace,
      template,
      workspaces,
      toast,
      dismissToast,
      showToast,
      loginByEmail,
      loginAsDemoCategory,
      logout,
      switchDemoCategory,
      switchPreviewTheme,
      updateWorkspace,
      resetDemoData,
      hasFeature,
    ]
  );

  return (
    <TenantAdminContext.Provider value={value}>
      {children}
    </TenantAdminContext.Provider>
  );
}

export function useTenantAdmin(): TenantAdminContextValue {
  const ctx = useContext(TenantAdminContext);
  if (!ctx) {
    throw new Error("useTenantAdmin must be used inside TenantAdminProvider");
  }
  return ctx;
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ApiClientError, apiRequest } from "@/lib/api/client";
import { getLiveTenantUrl } from "@/lib/tenant/url";
import { getTemplate, templatesByCategory } from "@/templates";
import type { BusinessCategory, TemplateConfig } from "@/types/template";
import {
  ensureLocaleFontLoaded,
  formatMessage,
  getCachedDictionary,
  isAdminLocale,
  loadAdminDictionary,
  type AdminLocale,
  type AdminMessageKey,
  type AdminMessages,
} from "../i18n";
import type { TenantWorkspaceData } from "../types";

export interface PublicTenantBranding {
  subdomain: string;
  businessName: string;
  logoText: string;
  primaryLogoUrl: string | null;
  headerLogoUrl: string | null;
  status: "trial" | "active" | "inactive";
  adminLocale?: AdminLocale;
  businessType: BusinessCategory;
  themeSlug: string;
}

export type MediaFolder =
  | "logos"
  | "slides"
  | "catalogue"
  | "gallery"
  | "highlights"
  | "team"
  | "about";

interface TenantAdminContextValue {
  hydrated: boolean;
  loading: boolean;
  workspace: TenantWorkspaceData | null;
  template: TemplateConfig | null;
  branding: PublicTenantBranding | null;
  brandingError: string | null;
  isImpersonating: boolean;
  passwordChangeRequired: boolean;
  previewVersion: number;
  bumpPreview: () => void;
  tourOpen: boolean;
  startTour: () => void;
  completeTour: () => Promise<void>;
  liveSiteUrl: string;
  locale: AdminLocale;
  setLocale: (next: AdminLocale) => Promise<void>;
  t: (key: AdminMessageKey, vars?: Record<string, string | number>) => string;
  sessionMessage: string | null;
  toast: string | null;
  dismissToast: () => void;
  showToast: (message: string) => void;
  login: (
    email: string,
    password: string
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  logout: () => Promise<void>;
  refreshWorkspace: () => Promise<void>;
  changePassword: (newPassword: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  /** Strictly enforces Layer A (BT sections) + Layer B (plan features) in UI. */
  canManageSection: (sectionKey: string) => boolean;
  hasFeature: (key: string) => boolean;
  /** Authenticated, impersonation-aware API helper with 401/403 safety handling. */
  tenantApi: <T>(path: string, options?: RequestInit) => Promise<T>;
  uploadMedia: (
    folder: MediaFolder,
    file: File
  ) => Promise<{ publicUrl: string; path: string } | null>;
  deleteMediaByUrl: (url: string | null | undefined) => Promise<void>;
  /** Updates local React state slice after a confirmed API mutation (never writes localStorage). */
  patchWorkspace: (updater: (prev: TenantWorkspaceData) => TenantWorkspaceData) => void;
}

const TenantAdminContext = createContext<TenantAdminContextValue | null>(null);

function extractSubdomainFromLocation(): string | null {
  if (typeof window === "undefined") return null;
  const host = window.location.hostname.toLowerCase();
  if (host.endsWith(".localhost")) {
    const slug = host.slice(0, -".localhost".length);
    return slug && !slug.includes(".") ? slug : null;
  }
  const primary = (process.env.NEXT_PUBLIC_PRIMARY_DOMAIN || "elite.com").toLowerCase();
  if (host.endsWith(`.${primary}`)) {
    const slug = host.slice(0, -(primary.length + 1));
    if (slug && !slug.includes(".") && !["www", "admin", "super", "api", "app"].includes(slug)) {
      return slug;
    }
  }
  const params = new URLSearchParams(window.location.search);
  return params.get("tenant")?.trim().toLowerCase() || null;
}

export function TenantAdminProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [workspace, setWorkspace] = useState<TenantWorkspaceData | null>(null);
  const [branding, setBranding] = useState<PublicTenantBranding | null>(null);
  const [brandingError, setBrandingError] = useState<string | null>(null);
  const [passwordChangeRequired, setPasswordChangeRequired] = useState(false);
  const [previewVersion, setPreviewVersion] = useState(0);
  const [tourOpen, setTourOpen] = useState(false);
  const tourAutoTriggeredRef = useRef(false);
  const [locale, setLocaleState] = useState<AdminLocale>("en");
  const [messages, setMessages] = useState<AdminMessages>(() =>
    getCachedDictionary("en")
  );
  const [sessionMessage, setSessionMessage] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Used strictly when a platform admin opens `/tenant-admin?tenantId=<uuid>&tenant=<slug>`
  const impersonateTenantIdRef = useRef<string | null>(null);
  const hostSubdomainRef = useRef<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const appendScopeQuery = useCallback((path: string): string => {
    const impId = impersonateTenantIdRef.current;
    if (!impId) return path;
    const sep = path.includes("?") ? "&" : "?";
    return `${path}${sep}tenantId=${encodeURIComponent(impId)}`;
  }, []);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<TenantWorkspaceData>(
        appendScopeQuery("/api/tenant/workspace")
      );
      setWorkspace(res.data);
      if (isAdminLocale(res.data.adminLocale)) {
        const nextLoc = res.data.adminLocale;
        setLocaleState(nextLoc);
        ensureLocaleFontLoaded(nextLoc);
        void loadAdminDictionary(nextLoc).then(setMessages);
      }
      setPasswordChangeRequired(false);
      setSessionMessage(null);
      return true;
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        setWorkspace(null);
        setPasswordChangeRequired(false);
        return false;
      }
      if (err instanceof ApiClientError && err.code === "PASSWORD_CHANGE_REQUIRED") {
        // Keep workspace strictly null until temporary password is replaced
        setWorkspace(null);
        setPasswordChangeRequired(true);
        setSessionMessage(null);
        return false;
      }
      showToast(
        err instanceof Error ? err.message : "Could not load your website data."
      );
      return false;
    } finally {
      setLoading(false);
    }
  }, [appendScopeQuery, showToast]);

  // Bootstrap: read host subdomain branding (for pre-login theme lock) + check live session
  useEffect(() => {
    let active = true;
    (async () => {
      const params = new URLSearchParams(window.location.search);
      const queryTenantId = params.get("tenantId")?.trim() || null;
      impersonateTenantIdRef.current = queryTenantId;
      const slug = extractSubdomainFromLocation();
      hostSubdomainRef.current = slug;

      if (slug) {
        try {
          const bRes = await apiRequest<PublicTenantBranding>(
            `/api/public/sites/${encodeURIComponent(slug)}/branding`
          );
          if (active) {
            setBranding(bRes.data);
            if (isAdminLocale(bRes.data.adminLocale)) {
              const nextLoc = bRes.data.adminLocale;
              setLocaleState(nextLoc);
              ensureLocaleFontLoaded(nextLoc);
              void loadAdminDictionary(nextLoc).then(setMessages);
            }
          }
        } catch (err) {
          if (active) {
            setBrandingError(
              err instanceof ApiClientError
                ? err.message
                : "Could not locate this business portal."
            );
          }
        }
      }

      // Check existing server session cookie
      try {
        await loadWorkspace();
      } catch {
        // Not signed in
      } finally {
        if (active) setHydrated(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [loadWorkspace]);

  const tenantApi = useCallback(
    async <T,>(path: string, options?: RequestInit): Promise<T> => {
      try {
        const res = await apiRequest<T>(appendScopeQuery(path), options);
        return res.data;
      } catch (err) {
        if (err instanceof ApiClientError) {
          if (err.status === 401) {
            setWorkspace(null);
            setPasswordChangeRequired(false);
            setSessionMessage("Your session expired. Please sign in again.");
          } else if (err.code === "PASSWORD_CHANGE_REQUIRED") {
            setWorkspace(null);
            setPasswordChangeRequired(true);
          } else if (
            err.code === "SECTION_DISABLED" ||
            err.code === "FEATURE_DISABLED"
          ) {
            showToast(err.message);
            void loadWorkspace();
          } else {
            showToast(err.message);
          }
        } else {
          showToast("Request failed. Please try again.");
        }
        throw err;
      }
    },
    [appendScopeQuery, loadWorkspace, showToast]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const res = await apiRequest<{ user: { mustChangePassword?: boolean } }>(
          "/api/auth/login",
          {
            method: "POST",
            body: JSON.stringify({
              email: email.trim().toLowerCase(),
              password,
              scope: "tenant",
              subdomain: hostSubdomainRef.current ?? undefined,
            }),
          }
        );
        impersonateTenantIdRef.current = null;
        setSessionMessage(null);
        if (res.data?.user?.mustChangePassword) {
          // Do not fetch workspace yet (strictly gated until password is changed)
          setWorkspace(null);
          setPasswordChangeRequired(true);
        } else {
          setPasswordChangeRequired(false);
          await loadWorkspace();
        }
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
    [loadWorkspace]
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } finally {
      impersonateTenantIdRef.current = null;
      tourAutoTriggeredRef.current = false;
      setTourOpen(false);
      setWorkspace(null);
      setPasswordChangeRequired(false);
    }
  }, []);

  const refreshWorkspace = useCallback(async () => {
    await loadWorkspace();
    showToast("Synced with live website");
  }, [loadWorkspace, showToast]);

  const changePassword = useCallback(
    async (newPassword: string) => {
      try {
        await apiRequest("/api/auth/change-password", {
          method: "POST",
          body: JSON.stringify({ newPassword }),
        });
        setPasswordChangeRequired(false);
        setWorkspace((prev) =>
          prev ? { ...prev, mustChangePassword: false } : prev
        );
        await loadWorkspace();
        showToast("Your password has been updated");
        return { ok: true as const };
      } catch (err) {
        return {
          ok: false as const,
          error:
            err instanceof ApiClientError
              ? err.message
              : "Could not update password.",
        };
      }
    },
    [loadWorkspace, showToast]
  );

  const uploadMedia = useCallback(
    async (
      folder: MediaFolder,
      file: File
    ): Promise<{ publicUrl: string; path: string } | null> => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      try {
        const res = await tenantApi<{
          publicUrl: string;
          path: string;
          storageUsedBytes: number;
        }>("/api/tenant/media/upload", {
          method: "POST",
          body: formData,
        });
        setWorkspace((prev) =>
          prev ? { ...prev, storageUsedBytes: res.storageUsedBytes } : prev
        );
        return { publicUrl: res.publicUrl, path: res.path };
      } catch {
        return null;
      }
    },
    [tenantApi]
  );

  const deleteMediaByUrl = useCallback(
    async (url: string | null | undefined) => {
      if (!url || !workspace) return;
      const marker = "/storage/v1/object/public/tenant-media/";
      const idx = url.indexOf(marker);
      if (idx === -1) return;
      const objectPath = url.slice(idx + marker.length).split("?")[0] ?? "";
      if (!objectPath.startsWith(`${workspace.id}/`)) return;

      try {
        await apiRequest(
          appendScopeQuery(`/api/tenant/media/${objectPath}`),
          { method: "DELETE" }
        );
      } catch {
        // Best-effort orphan cleanup; never block user workflow
      }
    },
    [appendScopeQuery, workspace]
  );

  const bumpPreview = useCallback(() => {
    setPreviewVersion((v) => v + 1);
  }, []);

  const patchWorkspace = useCallback(
    (updater: (prev: TenantWorkspaceData) => TenantWorkspaceData) => {
      setWorkspace((prev) => (prev ? updater(prev) : prev));
      setPreviewVersion((v) => v + 1);
    },
    []
  );

  const hasFeature = useCallback(
    (key: string) => Boolean(workspace?.effectiveFeatures?.[key]),
    [workspace]
  );

  const canManageSection = useCallback(
    (sectionKey: string) => {
      if (!workspace) return false;
      const def = workspace.sectionDefinitions.find((d) => d.key === sectionKey);
      if (def && !def.isActive) return false;
      const btRow = workspace.businessTypeSections.find(
        (m) => m.sectionKey === sectionKey
      );
      if (workspace.businessTypeSections.length > 0 && (!btRow || !btRow.enabled)) {
        return false;
      }
      if (def?.requiredFeatureKey && !workspace.effectiveFeatures[def.requiredFeatureKey]) {
        return false;
      }
      return true;
    },
    [workspace]
  );

  // Theme is STRICTLY locked to the ONE theme assigned by Superuser at creation
  const template = useMemo(() => {
    if (!workspace) return null;
    return (
      getTemplate(workspace.businessType, workspace.themeSlug) ??
      templatesByCategory[workspace.businessType][0]
    );
  }, [workspace]);

  const liveSiteUrl = useMemo(() => {
    if (!workspace) return "#";
    return getLiveTenantUrl(workspace.subdomain);
  }, [workspace]);

  const setLocale = useCallback(
    async (next: AdminLocale) => {
      setLocaleState(next);
      ensureLocaleFontLoaded(next);
      const dict = await loadAdminDictionary(next);
      setMessages(dict);

      // Persist per-tenant preference in DB when authenticated
      if (workspace) {
        try {
          await apiRequest(appendScopeQuery("/api/tenant/settings"), {
            method: "PATCH",
            body: JSON.stringify({ adminLocale: next }),
          });
          setWorkspace((prev) =>
            prev ? { ...prev, adminLocale: next } : prev
          );
        } catch {
          // Non-fatal; language stays active for this session
        }
      }
    },
    [appendScopeQuery, workspace]
  );

  // Auto-launch the 5-step guided tour ONCE on first real owner login
  // (after forced password change, never during Superadmin impersonation or when suspended)
  useEffect(() => {
    if (!workspace || tourAutoTriggeredRef.current) return;
    if (
      !workspace.mustChangePassword &&
      !workspace.isImpersonating &&
      workspace.status !== "inactive" &&
      !workspace.adminTourCompletedAt
    ) {
      tourAutoTriggeredRef.current = true;
      const timer = window.setTimeout(() => setTourOpen(true), 450);
      return () => window.clearTimeout(timer);
    }
  }, [workspace]);

  const startTour = useCallback(() => {
    tourAutoTriggeredRef.current = true;
    setTourOpen(true);
  }, []);

  const completeTour = useCallback(async () => {
    setTourOpen(false);
    if (!workspace || workspace.isImpersonating) return;
    const completedAt = new Date().toISOString();
    setWorkspace((prev) =>
      prev ? { ...prev, adminTourCompletedAt: completedAt } : prev
    );
    try {
      await apiRequest(appendScopeQuery("/api/tenant/settings"), {
        method: "PATCH",
        body: JSON.stringify({ adminTourCompleted: true }),
      });
    } catch {
      // Non-fatal; tour stays closed for this session
    }
  }, [appendScopeQuery, workspace]);

  const t = useCallback(
    (key: AdminMessageKey, vars?: Record<string, string | number>) =>
      formatMessage(messages, key, vars),
    [messages]
  );

  const value = useMemo<TenantAdminContextValue>(
    () => ({
      hydrated,
      loading,
      workspace,
      template,
      branding,
      brandingError,
      isImpersonating: Boolean(workspace?.isImpersonating),
      passwordChangeRequired,
      previewVersion,
      bumpPreview,
      tourOpen,
      startTour,
      completeTour,
      liveSiteUrl,
      locale,
      setLocale,
      t,
      sessionMessage,
      toast,
      dismissToast,
      showToast,
      login,
      logout,
      refreshWorkspace,
      changePassword,
      canManageSection,
      hasFeature,
      tenantApi,
      uploadMedia,
      deleteMediaByUrl,
      patchWorkspace,
    }),
    [
      hydrated,
      loading,
      workspace,
      template,
      branding,
      brandingError,
      passwordChangeRequired,
      previewVersion,
      bumpPreview,
      tourOpen,
      startTour,
      completeTour,
      liveSiteUrl,
      locale,
      setLocale,
      t,
      sessionMessage,
      toast,
      dismissToast,
      showToast,
      login,
      logout,
      refreshWorkspace,
      changePassword,
      canManageSection,
      hasFeature,
      tenantApi,
      uploadMedia,
      deleteMediaByUrl,
      patchWorkspace,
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

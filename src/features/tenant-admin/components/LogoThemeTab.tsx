"use client";

import { FormEvent, useState } from "react";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { LanguageSwitcher } from "./LanguageSwitcher";
import {
  AdminButton,
  AdminCard,
  SectionHeader,
  StatusPill,
  inputCls,
  labelCls,
} from "./ui";

type LogoField = "primaryLogoUrl" | "headerLogoUrl" | "faviconUrl";

export function LogoThemeTab() {
  const {
    workspace,
    template,
    liveSiteUrl,
    isImpersonating,
    tenantApi,
    uploadMedia,
    deleteMediaByUrl,
    patchWorkspace,
    changePassword,
    showToast,
    t,
  } = useTenantAdmin();

  const [logoText, setLogoText] = useState(workspace?.logoText ?? "");
  const [savingText, setSavingText] = useState(false);
  const [busyField, setBusyField] = useState<LogoField | null>(null);

  // Account password rotation state
  const [nextPw, setNextPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwError, setPwError] = useState<string | null>(null);
  const [savingPw, setSavingPw] = useState(false);

  if (!workspace || !template) return null;

  async function handleSaveLogoText(e: FormEvent) {
    e.preventDefault();
    setSavingText(true);
    try {
      await tenantApi("/api/tenant/settings", {
        method: "PATCH",
        body: JSON.stringify({ logoText: logoText.trim() }),
      });
      patchWorkspace((prev) => ({ ...prev, logoText: logoText.trim() }));
      showToast("Wordmark updated");
    } catch {
      // Handled
    } finally {
      setSavingText(false);
    }
  }

  async function handleUpload(field: LogoField, file: File | null) {
    if (!file) return;
    setBusyField(field);
    const previousUrl = workspace![field];
    const uploaded = await uploadMedia("logos", file);
    if (!uploaded) {
      setBusyField(null);
      return;
    }

    try {
      await tenantApi("/api/tenant/settings", {
        method: "PATCH",
        body: JSON.stringify({ [field]: uploaded.publicUrl }),
      });
      patchWorkspace((prev) => ({ ...prev, [field]: uploaded.publicUrl }));
      if (previousUrl) await deleteMediaByUrl(previousUrl);
      showToast("Brand asset updated");
    } catch {
      await deleteMediaByUrl(uploaded.publicUrl);
    } finally {
      setBusyField(null);
    }
  }

  async function handleRemove(field: LogoField) {
    const previousUrl = workspace![field];
    if (!previousUrl) return;
    setBusyField(field);
    try {
      await tenantApi("/api/tenant/settings", {
        method: "PATCH",
        body: JSON.stringify({ [field]: null }),
      });
      patchWorkspace((prev) => ({ ...prev, [field]: null }));
      await deleteMediaByUrl(previousUrl);
      showToast("Asset removed");
    } catch {
      // Handled
    } finally {
      setBusyField(null);
    }
  }

  async function handlePasswordUpdate(e: FormEvent) {
    e.preventDefault();
    if (nextPw.length < 8) {
      setPwError("Use at least 8 characters with letters and a number.");
      return;
    }
    if (!/[A-Za-z]/.test(nextPw) || !/[0-9]/.test(nextPw)) {
      setPwError("Include at least one letter and one number.");
      return;
    }
    if (nextPw !== confirmPw) {
      setPwError("Passwords do not match.");
      return;
    }
    setPwError(null);
    setSavingPw(true);
    try {
      const res = await changePassword(nextPw);
      if (!res.ok) {
        setPwError(res.error);
      } else {
        setNextPw("");
        setConfirmPw("");
      }
    } finally {
      setSavingPw(false);
    }
  }

  const assets = [
    {
      field: "primaryLogoUrl" as const,
      title: t("primaryLogo"),
      hint: "High resolution PNG or WebP",
      value: workspace.primaryLogoUrl,
    },
    {
      field: "headerLogoUrl" as const,
      title: t("headerLogo"),
      hint: "Compact horizontal navbar logo",
      value: workspace.headerLogoUrl,
    },
    {
      field: "faviconUrl" as const,
      title: t("faviconLogo"),
      hint: "Square PNG/JPG for browser tabs",
      value: workspace.faviconUrl,
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <SectionHeader
        title={t("brandTitle")}
        subtitle={t("brandSubtitle")}
      />

      {/* Per-tenant Admin Panel Language */}
      <AdminCard className="p-5">
        <LanguageSwitcher variant="card" />
      </AdminCard>

      {/* Wordmark */}
      <AdminCard className="p-5">
        <form
          onSubmit={(e) => void handleSaveLogoText(e)}
          className="flex flex-wrap items-end gap-3"
        >
          <div className="min-w-[220px] flex-1">
            <label htmlFor="logo-text-input" className={labelCls}>
              {t("wordmarkLabel")}
            </label>
            <input
              id="logo-text-input"
              maxLength={80}
              placeholder={workspace.businessName}
              value={logoText}
              onChange={(e) => setLogoText(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
          <AdminButton
            type="submit"
            variant={
              logoText.trim() !== workspace.logoText.trim()
                ? "primary"
                : "secondary"
            }
            disabled={savingText || logoText.trim() === workspace.logoText.trim()}
          >
            {savingText ? t("saving") : t("saveWordmark")}
          </AdminButton>
        </form>
      </AdminCard>

      {/* Asset uploads */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {assets.map((asset) => {
          const isBusy = busyField === asset.field;
          return (
            <AdminCard key={asset.field} className="flex flex-col gap-3 p-4">
              <div className="flex h-24 items-center justify-center overflow-hidden rounded-[var(--adm-radius-sm)] border border-dashed border-[var(--adm-border)] bg-[var(--adm-bg)] p-3">
                {asset.value ? (
                  <img
                    src={asset.value}
                    alt={asset.title}
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <span className="text-[16px] font-bold text-[var(--adm-muted)] [font-family:var(--adm-brand-font)]">
                    {workspace.logoText || workspace.businessName}
                  </span>
                )}
              </div>

              <div>
                <p className="text-[13.5px] font-semibold text-[var(--adm-text)]">
                  {asset.title}
                </p>
                <p className="text-[12px] text-[var(--adm-muted)]">{asset.hint}</p>
              </div>

              <div className="mt-auto flex items-center gap-2">
                <label className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface)] text-[12px] font-medium text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)]">
                  {isBusy
                    ? t("uploading")
                    : asset.value
                      ? t("replace")
                      : t("upload")}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    disabled={isBusy}
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      e.target.value = "";
                      void handleUpload(asset.field, file);
                    }}
                  />
                </label>
                {asset.value && (
                  <AdminButton
                    variant="ghost"
                    size="sm"
                    disabled={isBusy}
                    className="text-[var(--adm-danger-text)]"
                    onClick={() => void handleRemove(asset.field)}
                  >
                    {t("remove")}
                  </AdminButton>
                )}
              </div>
            </AdminCard>
          );
        })}
      </div>

      {/* Read-only assigned theme */}
      <AdminCard className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-[14px] font-semibold text-[var(--adm-text)]">
                {template.name}
              </p>
              <StatusPill tone="neutral">{t("assignedTheme")}</StatusPill>
            </div>
            <p className="mt-1 max-w-[520px] text-[12.5px] text-[var(--adm-muted)]">
              {t("assignedThemeNote")}
            </p>
          </div>
          <a
            href={liveSiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-8 items-center rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-[12.5px] font-medium text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)]"
          >
            {t("viewSite")} ↗
          </a>
        </div>

        <div className="mt-4 flex flex-wrap gap-5 border-t border-[var(--adm-border-subtle)] pt-4">
          {[
            { label: "Background", color: template.colors.bg },
            { label: "Surface", color: template.colors.surface },
            { label: "Hero", color: template.colors.heroBg },
            { label: "Accent", color: template.colors.accent },
          ].map((sw) => (
            <div key={sw.label} className="flex items-center gap-2">
              <span
                className="h-6 w-6 rounded-[6px] border border-black/15"
                style={{ backgroundColor: sw.color }}
              />
              <div>
                <p className="text-[11.5px] font-medium text-[var(--adm-text)]">
                  {sw.label}
                </p>
                <p className="font-mono text-[10.5px] text-[var(--adm-muted)]">
                  {sw.color}
                </p>
              </div>
            </div>
          ))}
        </div>
      </AdminCard>

      {/* Account Security: Change Password */}
      {!isImpersonating && (
        <AdminCard className="p-5">
          <h2 className="text-[14px] font-semibold text-[var(--adm-text)]">
            {t("changePasswordTitle")}
          </h2>
          <p className="mt-0.5 text-[12.5px] text-[var(--adm-muted)]">
            {t("signedInAs")}{" "}
            <strong className="text-[var(--adm-text)]">{workspace.email}</strong>
          </p>

          <form
            onSubmit={(e) => void handlePasswordUpdate(e)}
            className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            <div>
              <label htmlFor="sec-new-pw" className={labelCls}>
                {t("newPasswordLabel")}
              </label>
              <input
                id="sec-new-pw"
                type="password"
                required
                placeholder={t("pwHint")}
                value={nextPw}
                onChange={(e) => {
                  setNextPw(e.target.value);
                  if (pwError) setPwError(null);
                }}
                className={`${inputCls} mt-1`}
              />
            </div>
            <div>
              <label htmlFor="sec-confirm-pw" className={labelCls}>
                {t("confirmPasswordLabel")}
              </label>
              <input
                id="sec-confirm-pw"
                type="password"
                required
                placeholder={t("confirmPasswordLabel")}
                value={confirmPw}
                onChange={(e) => {
                  setConfirmPw(e.target.value);
                  if (pwError) setPwError(null);
                }}
                className={`${inputCls} mt-1`}
              />
            </div>
            {pwError && (
              <p className="text-[12px] text-[var(--adm-danger-text)] sm:col-span-2">
                {pwError}
              </p>
            )}
            <div className="sm:col-span-2 sm:flex sm:justify-end">
              <AdminButton type="submit" variant="secondary" disabled={savingPw}>
                {savingPw ? t("updatingPassword") : t("updatePasswordBtn")}
              </AdminButton>
            </div>
          </form>
        </AdminCard>
      )}
    </div>
  );
}

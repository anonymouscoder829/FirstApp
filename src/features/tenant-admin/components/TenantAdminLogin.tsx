"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { getTemplate, templatesByCategory } from "@/templates";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { getLocaleOption } from "../i18n";
import { buildAdminThemeVars } from "../lib/admin-theme";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { inputCls, labelCls } from "./ui";

export function TenantAdminLogin() {
  const { branding, brandingError, sessionMessage, login, locale, t } =
    useTenantAdmin();
  const localeFontStack = getLocaleOption(locale).fontStack;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Match the tenant's ONE assigned theme even before authentication
  const activeTemplate = branding
    ? getTemplate(branding.businessType, branding.themeSlug) ??
      templatesByCategory[branding.businessType][0]
    : null;

  const displayName = branding?.businessName || `${siteConfig.name} Studio`;
  const logoSrc = branding?.headerLogoUrl ?? branding?.primaryLogoUrl ?? null;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      const res = await login(email, password);
      if (!res.ok) setError(res.error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      lang={locale}
      style={
        activeTemplate
          ? buildAdminThemeVars(activeTemplate, localeFontStack)
          : localeFontStack
            ? { fontFamily: localeFontStack }
            : undefined
      }
      className={
        activeTemplate
          ? "relative flex min-h-screen flex-col items-center justify-center bg-[var(--adm-bg)] px-4 py-10 text-[var(--adm-text)] [font-family:var(--adm-body-font)]"
          : "relative flex min-h-screen flex-col items-center justify-center bg-[#f6f7f9] px-4 py-10 text-[#111827]"
      }
    >
      {/* Pre-login compact language switcher */}
      <div className="fixed right-4 top-4 z-20 sm:right-6 sm:top-5">
        <LanguageSwitcher variant="compact" />
      </div>

      <div className="w-full max-w-[410px]">
        {/* Brand identity */}
        <div className="mb-6 flex flex-col items-center text-center">
          {logoSrc ? (
            <img
              src={logoSrc}
              alt={displayName}
              className="mb-3.5 h-12 w-auto max-w-[180px] object-contain"
            />
          ) : (
            <span
              className="mb-3.5 inline-flex h-11 w-11 items-center justify-center rounded-xl text-[18px] font-bold shadow-sm"
              style={{
                backgroundColor: activeTemplate?.colors.accent ?? "#111827",
                color: activeTemplate?.colors.accentText ?? "#ffffff",
              }}
            >
              {displayName.charAt(0).toUpperCase()}
            </span>
          )}
          <h1
            className={
              activeTemplate
                ? "text-[23px] font-bold tracking-[-0.02em] text-[var(--adm-text)] [font-family:var(--adm-heading-font)]"
                : "text-[21px] font-semibold tracking-[-0.02em] text-[#111827]"
            }
          >
            {displayName}
          </h1>
          <p
            className={
              activeTemplate
                ? "mt-1 text-[13.5px] text-[var(--adm-muted)]"
                : "mt-1 text-[13.5px] text-[#6b7280]"
            }
          >
            {t("loginSubtitle")}
          </p>
        </div>

        {brandingError && (
          <div className="mb-4 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-center text-[13px] text-[#b91c1c]">
            {brandingError}
          </div>
        )}

        {sessionMessage && !error && (
          <div className="mb-4 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-4 py-2.5 text-center text-[12.5px] text-[#92400e]">
            {sessionMessage}
          </div>
        )}

        {branding?.status === "inactive" && (
          <div className="mb-4 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 py-2.5 text-center text-[12.5px] text-[#b91c1c]">
            This website is currently suspended. Contact support to reactivate.
          </div>
        )}

        {/* Auth card */}
        <div
          className={
            activeTemplate
              ? "rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-6 shadow-[var(--adm-shadow)]"
              : "rounded-xl border border-[#e5e7eb] bg-white p-6 shadow-xs"
          }
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="ta-email"
                className={
                  activeTemplate
                    ? labelCls
                    : "text-[12.5px] font-medium text-[#374151]"
                }
              >
                {t("emailLabel")}
              </label>
              <input
                id="ta-email"
                type="email"
                required
                autoComplete="username"
                placeholder="owner@business.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                className={
                  activeTemplate
                    ? inputCls
                    : "h-9.5 w-full rounded-md border border-[#d1d5db] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#111827]"
                }
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="ta-password"
                  className={
                    activeTemplate
                      ? labelCls
                      : "text-[12.5px] font-medium text-[#374151]"
                  }
                >
                  {t("passwordLabel")}
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className={
                    activeTemplate
                      ? "cursor-pointer text-[12px] font-medium text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
                      : "cursor-pointer text-[12px] font-medium text-[#6b7280] hover:text-[#111827]"
                  }
                >
                  {showPassword ? t("hidePassword") : t("showPassword")}
                </button>
              </div>
              <input
                id="ta-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                className={
                  activeTemplate
                    ? inputCls
                    : "h-9.5 w-full rounded-md border border-[#d1d5db] bg-white px-3 text-[13.5px] text-[#111827] outline-none focus:border-[#111827]"
                }
              />
            </div>

            {error && (
              <p
                role="alert"
                className={
                  activeTemplate
                    ? "rounded-[var(--adm-radius-sm)] bg-[var(--adm-danger-bg)] px-3 py-2 text-[12.5px] text-[var(--adm-danger-text)]"
                    : "rounded-md border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-[12.5px] text-[#b91c1c]"
                }
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={
                activeTemplate
                  ? "mt-1 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] bg-[var(--adm-accent)] text-[14px] font-semibold text-[var(--adm-accent-text)] transition-opacity hover:opacity-90 disabled:opacity-60"
                  : "mt-1 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-md bg-[#111827] text-[14px] font-medium text-white hover:bg-[#1f2937] disabled:opacity-60"
              }
            >
              {submitting ? t("signingIn") : t("signIn")}
            </button>
          </form>
        </div>

        <p
          className={
            activeTemplate
              ? "mt-5 text-center text-[12px] text-[var(--adm-muted)]"
              : "mt-5 text-center text-[12px] text-[#6b7280]"
          }
        >
          {branding ? (
            <Link href="/" className="hover:underline">
              ← {t("backToBusiness", { name: displayName })}
            </Link>
          ) : (
            <Link href="/" className="hover:underline">
              ← {t("backToBusiness", { name: siteConfig.name })}
            </Link>
          )}
        </p>
      </div>
    </div>
  );
}

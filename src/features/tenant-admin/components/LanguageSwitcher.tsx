"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { useTenantAdmin } from "../context/TenantAdminContext";
import {
  LOCALE_OPTIONS,
  getLocaleOption,
  type AdminLocale,
} from "../i18n";

interface LanguageSwitcherProps {
  /** Compact pill for topbar/login, or full-width select card for Settings. */
  variant?: "compact" | "card";
}

export function LanguageSwitcher({ variant = "compact" }: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useTenantAdmin();
  const [open, setOpen] = useState(false);
  const current = getLocaleOption(locale);

  if (variant === "card") {
    return (
      <div className="flex flex-col gap-3">
        <div>
          <p className="text-[14px] font-semibold text-[var(--adm-text)]">
            {t("languageLabel")}
          </p>
          <p className="mt-0.5 text-[12.5px] leading-[1.5] text-[var(--adm-muted)]">
            {t("languageHint")}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {LOCALE_OPTIONS.map((opt) => {
            const active = opt.code === locale;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => void setLocale(opt.code)}
                className={cn(
                  "flex min-h-[46px] cursor-pointer items-center justify-between rounded-[var(--adm-radius-sm)] border px-3 py-2 text-left transition-colors",
                  active
                    ? "border-[var(--adm-accent-border)] bg-[var(--adm-accent-soft)] text-[var(--adm-accent-ink)]"
                    : "border-[var(--adm-border)] bg-[var(--adm-bg)] text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)]"
                )}
              >
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] font-semibold leading-snug">
                    {opt.nativeLabel}
                  </p>
                  {opt.code !== "en" && (
                    <p className="truncate text-[11px] opacity-75">
                      {opt.englishLabel}
                    </p>
                  )}
                </div>
                {active && (
                  <span className="ml-2 text-[12px] font-bold" aria-hidden="true">
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="relative" data-tour="language-switcher">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={t("languageLabel")}
        aria-expanded={open}
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2.5 text-[12px] font-medium text-[var(--adm-text)] transition-colors hover:bg-[var(--adm-surface-hover)]"
      >
        <svg
          className="h-3.5 w-3.5 shrink-0 text-[var(--adm-muted)]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
          <path d="M2 12h20" />
        </svg>
        <span className="hidden sm:inline">{current.nativeLabel}</span>
        <span className="sm:hidden uppercase">{current.code}</span>
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setOpen(false)}
          />
          <div
            role="menu"
            className="absolute right-0 top-10 z-40 w-[184px] rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-1 shadow-[var(--adm-shadow)]"
          >
            {LOCALE_OPTIONS.map((opt) => {
              const active = opt.code === locale;
              return (
                <button
                  key={opt.code}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    void setLocale(opt.code as AdminLocale);
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-[var(--adm-radius-sm)] px-3 py-2 text-left text-[12.5px] transition-colors",
                    active
                      ? "bg-[var(--adm-accent-soft)] font-semibold text-[var(--adm-accent-ink)]"
                      : "font-medium text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)]"
                  )}
                >
                  <span>
                    {opt.nativeLabel}
                    {opt.code !== "en" && (
                      <span className="ml-1.5 text-[11px] font-normal opacity-65">
                        {opt.englishLabel}
                      </span>
                    )}
                  </span>
                  {active && <span aria-hidden="true">✓</span>}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

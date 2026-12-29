"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { getTemplate, templatesByCategory } from "@/templates";
import type { BusinessCategory } from "@/types/template";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { buildAdminThemeVars } from "../lib/admin-theme";
import { inputCls, labelCls } from "./ui";

const DEMO_SHOPS: Array<{
  category: BusinessCategory;
  name: string;
  subtitle: string;
  email: string;
  password: string;
}> = [
  {
    category: "bakery",
    name: "HK Bakery",
    subtitle: "Warm Oven theme",
    email: "harish@hkbakery.local",
    password: "Bakery@123",
  },
  {
    category: "gym",
    name: "IronFit Gym",
    subtitle: "Pulse dark theme",
    email: "karthik@ironfit.local",
    password: "Gym@12345",
  },
  {
    category: "salon",
    name: "Lumi Salon",
    subtitle: "Bloom blush theme",
    email: "meera@lumisalon.local",
    password: "Salon@123",
  },
];

export function TenantAdminLogin() {
  const { workspaces, loginByEmail, loginAsDemoCategory } = useTenantAdmin();
  const [previewCategory, setPreviewCategory] =
    useState<BusinessCategory>("bakery");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const activeWorkspace = workspaces[previewCategory];
  const activeTemplate =
    getTemplate(activeWorkspace.businessType, activeWorkspace.themeSlug) ??
    templatesByCategory[previewCategory][0];

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const res = loginByEmail(email, password);
    if (!res.ok) setError(res.error);
  }

  return (
    <div
      style={buildAdminThemeVars(activeTemplate)}
      className="flex min-h-screen flex-col items-center justify-center bg-[var(--adm-bg)] px-4 py-10 text-[var(--adm-text)] transition-colors duration-300 [font-family:var(--adm-body-font)]"
    >
      <div className="w-full max-w-[420px]">
        {/* Brand preview identity */}
        <div className="mb-6 flex flex-col items-center text-center">
          <span
            className="mb-3.5 inline-flex h-12 w-12 items-center justify-center rounded-[var(--adm-radius)] text-[19px] font-bold [font-family:var(--adm-heading-font)]"
            style={{
              backgroundColor: activeTemplate.colors.accent,
              color: activeTemplate.colors.accentText,
            }}
          >
            {activeWorkspace.businessName.charAt(0)}
          </span>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[var(--adm-text)] [font-family:var(--adm-heading-font)]">
            {activeWorkspace.businessName}
          </h1>
          <p className="mt-1 text-[13.5px] text-[var(--adm-muted)]">
            Sign in to manage your website, offers &amp; customer requests
          </p>
        </div>

        {/* Auth card */}
        <div className="rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-6 shadow-[var(--adm-shadow)]">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ta-email" className={labelCls}>
                Email address
              </label>
              <input
                id="ta-email"
                type="email"
                required
                autoComplete="username"
                placeholder={activeWorkspace.email}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="ta-password" className={labelCls}>
                Password
              </label>
              <input
                id="ta-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                className={inputCls}
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-[var(--adm-radius-sm)] bg-[var(--adm-danger-bg)] px-3 py-2 text-[12.5px] text-[var(--adm-danger-text)]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-1 inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] bg-[var(--adm-accent)] text-[14px] font-semibold text-[var(--adm-accent-text)] transition-opacity hover:opacity-90"
            >
              Sign in to my studio
            </button>
          </form>
        </div>

        {/* One-click demo shop selector (shows theme-matched admin!) */}
        <div className="mt-5 rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-4">
          <p className="mb-3 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[var(--adm-muted)]">
            Try a themed demo shop
          </p>
          <div className="flex flex-col gap-2">
            {DEMO_SHOPS.map((shop) => {
              const tpl =
                getTemplate(shop.category, workspaces[shop.category].themeSlug) ??
                templatesByCategory[shop.category][0];
              const isSelected = previewCategory === shop.category;
              return (
                <div
                  key={shop.category}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-[var(--adm-radius-sm)] border px-3 py-2.5 transition-colors",
                    isSelected
                      ? "border-[var(--adm-accent)] bg-[var(--adm-surface-alt)]"
                      : "border-[var(--adm-border)] bg-[var(--adm-bg)]"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewCategory(shop.category);
                      setEmail(shop.email);
                      setPassword(shop.password);
                      setError(null);
                    }}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                  >
                    <span
                      className="h-5 w-5 shrink-0 rounded-full border border-black/15"
                      style={{ backgroundColor: tpl.colors.accent }}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-[var(--adm-text)]">
                        {shop.name}
                      </p>
                      <p className="truncate text-[11.5px] text-[var(--adm-muted)]">
                        {shop.subtitle}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => loginAsDemoCategory(shop.category)}
                    className="shrink-0 cursor-pointer rounded-[var(--adm-radius-sm)] bg-[var(--adm-accent)] px-3 py-1.5 text-[12px] font-semibold text-[var(--adm-accent-text)] transition-opacity hover:opacity-90"
                  >
                    Open
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <p className="mt-5 text-center text-[12.5px] text-[var(--adm-muted)]">
          <Link href="/" className="hover:text-[var(--adm-text)]">
            ← Back to website
          </Link>
        </p>
      </div>
    </div>
  );
}

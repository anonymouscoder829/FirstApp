"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { useSuperadmin } from "../context/SuperadminContext";

const DEMO_ACCOUNTS = [
  {
    label: "Superuser",
    email: "owner@elite.local",
    password: "Elite@2026",
  },
  {
    label: "Support staff",
    email: "support@elite.local",
    password: "Support@1",
  },
];

export function SuperadminLogin() {
  const { login } = useSuperadmin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showDemo, setShowDemo] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const result = login(email, password);
    if (!result.ok) {
      setError(result.error);
    }
  }

  function autofill(acc: (typeof DEMO_ACCOUNTS)[number]) {
    setEmail(acc.email);
    setPassword(acc.password);
    setError(null);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f6f7f9] px-4 py-12 text-[#111827]">
      <div className="w-full max-w-[392px]">
        {/* Brand header */}
        <div className="mb-7 flex flex-col items-center text-center">
          <Link
            href="/"
            className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#111318] shadow-sm"
            aria-label={siteConfig.name}
          >
            <span className="block h-3 w-3 rotate-45 rounded-[2px] bg-[#e5b84b]" />
          </Link>
          <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#111827]">
            Sign in to {siteConfig.name} Admin
          </h1>
          <p className="mt-1 text-[13.5px] text-[#6b7280]">
            Platform control console for tenants &amp; subscriptions
          </p>
        </div>

        {/* Auth card */}
        <div className="rounded-xl border border-[#e5e7eb] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="sa-email"
                className="text-[12.5px] font-medium text-[#374151]"
              >
                Email
              </label>
              <input
                id="sa-email"
                type="email"
                autoComplete="username"
                required
                placeholder="name@company.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                className="h-9 w-full rounded-md border border-[#d1d5db] bg-white px-3 text-[13.5px] text-[#111827] placeholder-[#9ca3af] outline-none transition-colors focus:border-[#111827] focus:ring-2 focus:ring-[#111827]/10"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="sa-password"
                  className="text-[12.5px] font-medium text-[#374151]"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="cursor-pointer text-[12px] font-medium text-[#6b7280] hover:text-[#111827]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <input
                id="sa-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                className="h-9 w-full rounded-md border border-[#d1d5db] bg-white px-3 text-[13.5px] text-[#111827] placeholder-[#9ca3af] outline-none transition-colors focus:border-[#111827] focus:ring-2 focus:ring-[#111827]/10"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-md border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-[12.5px] text-[#b91c1c]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              className="mt-1 inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-md bg-[#111827] px-4 text-[13.5px] font-medium text-white transition-colors hover:bg-[#1f2937] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827]"
            >
              Continue
            </button>
          </form>
        </div>

        {/* Quiet collapsible demo access note */}
        <div className="mt-4 rounded-lg border border-[#e5e7eb] bg-white/70 px-4 py-3">
          <button
            type="button"
            onClick={() => setShowDemo((prev) => !prev)}
            aria-expanded={showDemo}
            className="flex w-full cursor-pointer items-center justify-between text-[12px] font-medium text-[#6b7280] hover:text-[#111827]"
          >
            <span>Local demo credentials</span>
            <span>{showDemo ? "Hide" : "Show"}</span>
          </button>

          {showDemo && (
            <div className="mt-2.5 flex flex-col divide-y divide-[#f3f4f6] border-t border-[#f3f4f6] pt-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => autofill(acc)}
                  className="flex cursor-pointer items-center justify-between gap-2 py-2 text-left transition-colors hover:text-[#111827]"
                >
                  <div className="min-w-0">
                    <p className="text-[12px] font-medium text-[#111827]">
                      {acc.label}
                    </p>
                    <p className="truncate font-mono text-[11px] text-[#6b7280]">
                      {acc.email} / {acc.password}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11.5px] font-medium text-[#4b5563] underline underline-offset-2">
                    Fill
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-[12px] text-[#6b7280]">
          <Link href="/" className="transition-colors hover:text-[#111827]">
            ← Back to {siteConfig.name}
          </Link>
        </p>
      </div>
    </div>
  );
}

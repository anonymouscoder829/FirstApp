"use client";

import { FormEvent, useState } from "react";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { AdminButton, inputCls, labelCls } from "./ui";

export function ForcePasswordModal({ standalone = false }: { standalone?: boolean }) {
  const { changePassword, logout } = useTenantAdmin();
  const [nextPw, setNextPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;

    if (nextPw.length < 8) {
      setError("Use at least 8 characters with letters and a number.");
      return;
    }
    if (!/[A-Za-z]/.test(nextPw) || !/[0-9]/.test(nextPw)) {
      setError("Include at least one letter and one number.");
      return;
    }
    if (nextPw !== confirmPw) {
      setError("Passwords do not match.");
      return;
    }

    setError(null);
    setSaving(true);
    try {
      const res = await changePassword(nextPw);
      if (!res.ok) setError(res.error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-[420px] rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-6 shadow-[var(--adm-shadow)]"
      >
        <h2 className="text-[20px] font-bold text-[var(--adm-text)] [font-family:var(--adm-heading-font)]">
          Set your new password
        </h2>
        <p className="mt-1.5 text-[13px] leading-[1.55] text-[var(--adm-muted)]">
          Since this is your first sign-in, please replace your temporary
          password to keep your site safe.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="fp-new" className={labelCls}>
              New password
            </label>
            <input
              id="fp-new"
              type="password"
              required
              placeholder="Min 8 chars, letters & number"
              value={nextPw}
              onChange={(e) => {
                setNextPw(e.target.value);
                if (error) setError(null);
              }}
              className={inputCls}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="fp-confirm" className={labelCls}>
              Confirm password
            </label>
            <input
              id="fp-confirm"
              type="password"
              required
              placeholder="Re-enter password"
              value={confirmPw}
              onChange={(e) => {
                setConfirmPw(e.target.value);
                if (error) setError(null);
              }}
              className={inputCls}
            />
          </div>

          {error && (
            <p className="rounded-[var(--adm-radius-sm)] bg-[var(--adm-danger-bg)] px-3 py-2 text-[12.5px] text-[var(--adm-danger-text)]">
              {error}
            </p>
          )}

          <AdminButton type="submit" disabled={saving} className="mt-1 w-full">
            {saving ? "Saving…" : "Save password & continue"}
          </AdminButton>
        </form>

        {standalone && (
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => void logout()}
              className="cursor-pointer text-[12.5px] font-medium text-[var(--adm-muted)] hover:text-[var(--adm-text)] hover:underline"
            >
              Sign out &amp; use a different account
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

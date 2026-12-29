"use client";

import { FormEvent, useState } from "react";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { AdminButton, inputCls, labelCls } from "./ui";

export function ForcePasswordModal() {
  const { updateWorkspace } = useTenantAdmin();
  const [nextPw, setNextPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (nextPw.length < 8) {
      setError("Use at least 8 characters with uppercase, lowercase and a number.");
      return;
    }
    if (!/[A-Z]/.test(nextPw) || !/[a-z]/.test(nextPw) || !/[0-9]/.test(nextPw)) {
      setError("Include at least one uppercase letter, lowercase letter and number.");
      return;
    }
    if (nextPw !== confirmPw) {
      setError("Passwords do not match.");
      return;
    }

    updateWorkspace(
      (prev) => ({ ...prev, mustChangePassword: false }),
      "Your password has been updated"
    );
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
              placeholder="Min 8 chars, upper, lower & number"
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

          <AdminButton type="submit" className="mt-1 w-full">
            Save password &amp; continue
          </AdminButton>
        </form>
      </div>
    </div>
  );
}

"use client";

import { useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Shared theme-aware card surface matching the shop's selected template. */
export function AdminCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)]",
        className
      )}
    >
      {children}
    </div>
  );
}

/** Primary / secondary / ghost / danger buttons adapted to --adm-* tokens. */
export function AdminButton({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
}) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[var(--adm-radius-sm)] font-medium transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--adm-accent)] disabled:cursor-not-allowed disabled:opacity-45",
        size === "sm"
          ? "h-8 px-3 text-[12.5px]"
          : "h-10 px-4 text-[13.5px]",
        variant === "primary" &&
          "bg-[var(--adm-accent)] text-[var(--adm-accent-text)] hover:opacity-90",
        variant === "secondary" &&
          "border border-[var(--adm-border)] bg-[var(--adm-surface)] text-[var(--adm-text)] hover:bg-[var(--adm-surface-alt)]",
        variant === "ghost" &&
          "bg-transparent text-[var(--adm-muted)] hover:bg-[var(--adm-surface-alt)] hover:text-[var(--adm-text)]",
        variant === "danger" &&
          "border border-[var(--adm-border)] bg-[var(--adm-danger-bg)] text-[var(--adm-danger-text)] hover:opacity-85",
        className
      )}
    />
  );
}

/** Accessible sliding toggle switch styled in the tenant's own accent color. */
export function AdminSwitch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={cn(
        "relative inline-flex h-[24px] w-[42px] shrink-0 items-center rounded-full p-[3px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--adm-accent)]",
        checked ? "bg-[var(--adm-accent)]" : "bg-[var(--adm-border)]",
        disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer"
      )}
    >
      <span
        className={cn(
          "block h-[18px] w-[18px] rounded-full shadow-xs transition-transform duration-150",
          checked ? "translate-x-[18px]" : "translate-x-0",
          checked ? "bg-[var(--adm-accent-text)]" : "bg-white"
        )}
      />
    </button>
  );
}

/** Consistent section header with heading font personality. */
export function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[24px] font-bold leading-tight tracking-[-0.02em] text-[var(--adm-text)] [font-family:var(--adm-heading-font)] sm:text-[26px]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 max-w-[600px] text-[13.5px] leading-[1.55] text-[var(--adm-muted)]">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/** Slide-over drawer on desktop / bottom sheet on mobile with Escape support. */
export function AdminDrawer({
  title,
  subtitle,
  onClose,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px] sm:items-stretch sm:justify-end"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-2xl border border-[var(--adm-border)] bg-[var(--adm-surface)] shadow-[var(--adm-shadow)] sm:h-full sm:max-h-full sm:max-w-[480px] sm:rounded-none sm:border-y-0 sm:border-r-0"
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--adm-border)] px-5 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-[17px] font-bold text-[var(--adm-text)] [font-family:var(--adm-heading-font)]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-[12.5px] text-[var(--adm-muted)]">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] text-[var(--adm-muted)] hover:bg-[var(--adm-surface-alt)] hover:text-[var(--adm-text)]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>

        {footer && (
          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-[var(--adm-border)] bg-[var(--adm-bg)] px-5 py-3.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/** Shared themed text input classes. */
export const inputCls =
  "h-10 w-full rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-3 text-[13.5px] text-[var(--adm-text)] placeholder-[var(--adm-muted)] outline-none transition-colors focus:border-[var(--adm-accent)]";

export const textareaCls =
  "w-full rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-bg)] p-3 text-[13.5px] text-[var(--adm-text)] placeholder-[var(--adm-muted)] outline-none transition-colors focus:border-[var(--adm-accent)]";

export const labelCls =
  "text-[12.5px] font-medium text-[var(--adm-text)]";

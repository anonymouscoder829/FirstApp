"use client";

import { useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Shared theme-aware surface container with quiet hairline border. */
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
        "rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] shadow-[var(--adm-shadow-xs)]",
        className
      )}
    >
      {children}
    </div>
  );
}

/** Primary / secondary / ghost / danger buttons adapted to restrained --adm-* tokens. */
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
        "inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[var(--adm-radius-sm)] font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--adm-accent)] disabled:cursor-not-allowed disabled:opacity-45",
        size === "sm"
          ? "h-8 px-3 text-[12.5px]"
          : "h-9 px-3.5 text-[13px]",
        variant === "primary" &&
          "bg-[var(--adm-accent)] font-semibold text-[var(--adm-accent-text)] shadow-[var(--adm-shadow-xs)] hover:brightness-95 active:scale-[0.99]",
        variant === "secondary" &&
          "border border-[var(--adm-border)] bg-[var(--adm-surface)] text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)]",
        variant === "ghost" &&
          "bg-transparent text-[var(--adm-muted)] hover:bg-[var(--adm-surface-hover)] hover:text-[var(--adm-text)]",
        variant === "danger" &&
          "border border-[var(--adm-danger-text)]/25 bg-[var(--adm-danger-bg)] text-[var(--adm-danger-text)] hover:brightness-95",
        className
      )}
    />
  );
}

/** Accessible sliding toggle switch styled with calm tenant accent. */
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
        "relative inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full p-[2px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--adm-accent)]",
        checked ? "bg-[var(--adm-accent)]" : "bg-[var(--adm-border)]",
        disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer"
      )}
    >
      <span
        className={cn(
          "block h-[18px] w-[18px] rounded-full shadow-xs transition-transform duration-150",
          checked ? "translate-x-[16px]" : "translate-x-0",
          checked ? "bg-[var(--adm-accent-text)]" : "bg-white"
        )}
      />
    </button>
  );
}

/** Clean workspace section header — restrained sizing, zero shouting. */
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
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[20px] font-semibold leading-tight tracking-[-0.02em] text-[var(--adm-text)] sm:text-[22px]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 max-w-[640px] text-[13px] leading-[1.5] text-[var(--adm-muted)]">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}

/** Quiet semantic status pill with dot indicator. */
export function StatusPill({
  tone,
  children,
}: {
  tone: "ok" | "warn" | "danger" | "neutral" | "accent";
  children: ReactNode;
}) {
  const styles =
    tone === "ok"
      ? { bg: "var(--adm-ok-bg)", color: "var(--adm-ok-text)" }
      : tone === "warn"
        ? { bg: "var(--adm-warn-bg)", color: "var(--adm-warn-text)" }
        : tone === "danger"
          ? { bg: "var(--adm-danger-bg)", color: "var(--adm-danger-text)" }
          : tone === "accent"
            ? { bg: "var(--adm-accent-soft)", color: "var(--adm-accent-ink)" }
            : { bg: "var(--adm-surface-alt)", color: "var(--adm-muted)" };

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-medium whitespace-nowrap"
      style={{ backgroundColor: styles.bg, color: styles.color }}
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
      {children}
    </span>
  );
}

/** Calm horizontal underline sub-tabs used inside the 6 workspace hubs. */
export function SubTabs<T extends string>({
  items,
  active,
  onChange,
}: {
  items: Array<{ id: T; label: string; badge?: number }>;
  active: T;
  onChange: (id: T) => void;
}) {
  if (items.length <= 1) return null;
  return (
    <div
      role="tablist"
      className="mb-5 flex items-center gap-1 overflow-x-auto border-b border-[var(--adm-border)] [scrollbar-width:none]"
    >
      {items.map((item) => {
        const isActive = item.id === active;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={cn(
              "relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap px-3 pb-2.5 pt-1 text-[13px] transition-colors",
              isActive
                ? "font-semibold text-[var(--adm-text)]"
                : "font-medium text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
            )}
          >
            <span>{item.label}</span>
            {item.badge !== undefined && item.badge > 0 && (
              <span className="rounded-full bg-[var(--adm-accent-soft)] px-1.5 py-[1px] text-[10.5px] font-semibold tabular-nums text-[var(--adm-accent-ink)]">
                {item.badge}
              </span>
            )}
            {isActive && (
              <span className="absolute inset-x-0 bottom-[-1px] h-[2px] rounded-full bg-[var(--adm-accent)]" />
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Quiet, useful empty state replacing blank card voids. */
export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[var(--adm-radius-lg)] border border-dashed border-[var(--adm-border)] bg-[var(--adm-surface)] px-6 py-12 text-center">
      {icon && (
        <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--adm-surface-alt)] text-[var(--adm-muted)]">
          {icon}
        </div>
      )}
      <p className="text-[14px] font-semibold text-[var(--adm-text)]">{title}</p>
      {description && (
        <p className="mt-1 max-w-[380px] text-[13px] leading-[1.5] text-[var(--adm-muted)]">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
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
        className="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl border border-[var(--adm-border)] bg-[var(--adm-surface)] shadow-[var(--adm-shadow)] sm:h-full sm:max-h-full sm:max-w-[460px] sm:rounded-none sm:border-y-0 sm:border-r-0"
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--adm-border)] px-5 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-[16px] font-semibold text-[var(--adm-text)]">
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
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] text-[var(--adm-muted)] hover:bg-[var(--adm-surface-hover)] hover:text-[var(--adm-text)]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>

        {footer && (
          <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[var(--adm-border)] bg-[var(--adm-bg)] px-5 py-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/** Accessible in-app confirmation modal replacing native window.confirm(). */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  tone = "danger",
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "primary";
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !busy) onCancel();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        className="w-full max-w-[390px] rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-5 shadow-[var(--adm-shadow)]"
      >
        <h3
          id="confirm-dialog-title"
          className="text-[16px] font-semibold text-[var(--adm-text)]"
        >
          {title}
        </h3>
        <p className="mt-1.5 text-[13px] leading-[1.55] text-[var(--adm-muted)]">
          {description}
        </p>
        <div className="mt-5 flex items-center justify-end gap-2">
          <AdminButton
            type="button"
            variant="secondary"
            size="sm"
            disabled={busy}
            onClick={onCancel}
          >
            {cancelLabel}
          </AdminButton>
          <AdminButton
            type="button"
            variant={tone === "danger" ? "danger" : "primary"}
            size="sm"
            disabled={busy}
            onClick={onConfirm}
          >
            {busy ? "Please wait…" : confirmLabel}
          </AdminButton>
        </div>
      </div>
    </div>
  );
}

/** Sticky dirty-state save bar that slides into view only when changes are unsaved. */
export function UnsavedBar({
  dirty,
  saving,
  label = "You have unsaved changes",
  discardLabel = "Discard",
  saveLabel = "Save changes",
  savingLabel = "Saving…",
  onDiscard,
  onSave,
}: {
  dirty: boolean;
  saving?: boolean;
  label?: string;
  discardLabel?: string;
  saveLabel?: string;
  savingLabel?: string;
  onDiscard: () => void;
  onSave: () => void;
}) {
  if (!dirty) return null;
  return (
    <div className="sticky bottom-[70px] z-30 mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[var(--adm-radius-lg)] border border-[var(--adm-accent-border)] bg-[var(--adm-surface)] px-4 py-3 shadow-[var(--adm-shadow)] lg:bottom-4">
      <div className="flex items-center gap-2 text-[13px] font-medium text-[var(--adm-text)]">
        <span className="h-2 w-2 rounded-full bg-[var(--adm-accent)]" />
        <span>{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <AdminButton
          type="button"
          variant="ghost"
          size="sm"
          disabled={saving}
          onClick={onDiscard}
        >
          {discardLabel}
        </AdminButton>
        <AdminButton
          type="button"
          size="sm"
          disabled={saving}
          onClick={onSave}
        >
          {saving ? savingLabel : saveLabel}
        </AdminButton>
      </div>
    </div>
  );
}

/** Shared themed text input classes. */
export const inputCls =
  "h-9 w-full rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-3 text-[13px] text-[var(--adm-text)] placeholder-[var(--adm-muted)] outline-none transition-colors focus:border-[var(--adm-accent)]";

export const textareaCls =
  "w-full rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-bg)] p-3 text-[13px] text-[var(--adm-text)] placeholder-[var(--adm-muted)] outline-none transition-colors focus:border-[var(--adm-accent)]";

export const labelCls =
  "text-[12px] font-medium text-[var(--adm-text)]";

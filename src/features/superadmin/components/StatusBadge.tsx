import { cn } from "@/lib/cn";
import type { AdminRole, LeadStatus, PlanTier, TenantStatus } from "../types";

/**
 * Calm inline status indicator (dot + text) — keeps dense tables readable
 * without bordered pill clutter on every row.
 */
export function TenantStatusBadge({ status }: { status: TenantStatus }) {
  const dotColors: Record<TenantStatus, string> = {
    active: "bg-[#12b76a]",
    trial: "bg-[#d97706]",
    inactive: "bg-[#d92d20]",
  };

  const textColors: Record<TenantStatus, string> = {
    active: "text-[#067647]",
    trial: "text-[#92400e]",
    inactive: "text-[#b42318]",
  };

  const labels: Record<TenantStatus, string> = {
    active: "Active",
    trial: "Trial",
    inactive: "Suspended",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap text-[12.5px] font-medium",
        textColors[status]
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", dotColors[status])} />
      {labels[status]}
    </span>
  );
}

/** Calm inline status indicator for incoming demo leads. */
export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  const dotColors: Record<LeadStatus, string> = {
    new: "bg-[#2563eb]",
    contacted: "bg-[#d97706]",
    converted: "bg-[#12b76a]",
    closed: "bg-[#9ca3af]",
  };

  const textColors: Record<LeadStatus, string> = {
    new: "text-[#1d4ed8]",
    contacted: "text-[#92400e]",
    converted: "text-[#067647]",
    closed: "text-[#6b7280]",
  };

  const labels: Record<LeadStatus, string> = {
    new: "New",
    contacted: "Contacted",
    converted: "Converted",
    closed: "Closed",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap text-[12.5px] font-medium",
        textColors[status]
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", dotColors[status])} />
      {labels[status]}
    </span>
  );
}

/** Understated monochrome tier label matching enterprise billing consoles. */
export function PlanTierBadge({ tier }: { tier: PlanTier }) {
  const styles: Record<PlanTier, string> = {
    normal: "bg-[#f3f4f6] text-[#374151]",
    pro: "bg-[#18181b] text-white",
    super: "bg-[#f5f3ff] text-[#5b21b6] ring-1 ring-inset ring-[#ddd6fe]",
  };

  const labels: Record<PlanTier, string> = {
    normal: "Normal",
    pro: "Pro",
    super: "Super",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-1.5 py-[2px] text-[11px] font-medium leading-tight",
        styles[tier]
      )}
    >
      {labels[tier]}
    </span>
  );
}

export function RoleBadge({ role }: { role: AdminRole }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-1.5 py-[2px] text-[11px] font-medium leading-tight",
        role === "superuser"
          ? "bg-[#18181b] text-white"
          : "bg-[#f3f4f6] text-[#4b5563]"
      )}
    >
      {role === "superuser" ? "Superuser" : "Support"}
    </span>
  );
}

/** Accessible sliding toggle switch for real enterprise settings & flags. */
export function ToggleSwitch({
  checked,
  disabled,
  onChange,
  label,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
  label: string;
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
        "relative inline-flex h-[22px] w-[38px] shrink-0 items-center rounded-full p-[2px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18181b]",
        checked ? "bg-[#18181b]" : "bg-[#d4d4d8]",
        disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer"
      )}
    >
      <span
        className={cn(
          "block h-[18px] w-[18px] rounded-full bg-white shadow-sm transition-transform duration-150",
          checked ? "translate-x-[16px]" : "translate-x-0"
        )}
      />
    </button>
  );
}

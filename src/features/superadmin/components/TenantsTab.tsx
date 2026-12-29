"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { categoryLabels, getTemplate } from "@/templates";
import type { BusinessCategory } from "@/types/template";
import { useSuperadmin } from "../context/SuperadminContext";
import {
  formatRelativeTime,
  formatShortDate,
  getDaysRemaining,
} from "../lib/format";
import type { PlanTier, TenantRecord, TenantStatus } from "../types";
import { MarkPaidModal } from "./MarkPaidModal";
import { PlanTierBadge, TenantStatusBadge } from "./StatusBadge";
import { TenantDetailDrawer } from "./TenantDetailDrawer";

interface TenantsTabProps {
  initialSelectedTenantId?: string | null;
  onClearInitialSelected?: () => void;
}

export function TenantsTab({
  initialSelectedTenantId = null,
  onClearInitialSelected,
}: TenantsTabProps) {
  const { state } = useSuperadmin();
  const searchRef = useRef<HTMLInputElement | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | TenantStatus>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | BusinessCategory>("all");
  const [tierFilter, setTierFilter] = useState<"all" | PlanTier>("all");
  const [showDemo, setShowDemo] = useState(true);

  const [selectedTenantId, setSelectedTenantId] = useState<string | null>(
    initialSelectedTenantId
  );
  const [payingTenant, setPayingTenant] = useState<TenantRecord | null>(null);

  useEffect(() => {
    if (initialSelectedTenantId) {
      setSelectedTenantId(initialSelectedTenantId);
      onClearInitialSelected?.();
    }
  }, [initialSelectedTenantId, onClearInitialSelected]);

  // Press "/" to quickly focus search (standard power-user shortcut).
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      e.preventDefault();
      searchRef.current?.focus();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.tenants.filter((t) => {
      if (!showDemo && t.isDemo) return false;
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (typeFilter !== "all" && t.businessType !== typeFilter) return false;
      if (tierFilter !== "all" && t.planTier !== tierFilter) return false;
      if (!q) return true;
      return (
        t.businessName.toLowerCase().includes(q) ||
        t.subdomain.toLowerCase().includes(q) ||
        t.ownerName.toLowerCase().includes(q) ||
        t.ownerEmail.toLowerCase().includes(q)
      );
    });
  }, [state.tenants, search, statusFilter, typeFilter, tierFilter, showDemo]);

  const hasFilters =
    Boolean(search.trim()) ||
    statusFilter !== "all" ||
    typeFilter !== "all" ||
    tierFilter !== "all" ||
    !showDemo;

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setTypeFilter("all");
    setTierFilter("all");
    setShowDemo(true);
  }

  const selectedTenant =
    state.tenants.find((t) => t.id === selectedTenantId) ?? null;

  return (
    <div className="flex flex-col gap-4">
      {/* Compact filter bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-[270px]">
            <svg
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9ca3af]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              ref={searchRef}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tenants…"
              aria-label="Search tenants"
              className="h-8.5 w-full rounded-md border border-[#d1d5db] bg-white pl-8 pr-7 text-[13px] text-[#111827] placeholder-[#9ca3af] outline-none focus:border-[#111827]"
            />
            {!search && (
              <kbd className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border border-[#e5e7eb] bg-[#f9fafb] px-1 text-[10px] font-medium text-[#6b7280] sm:inline">
                /
              </kbd>
            )}
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | TenantStatus)
            }
            aria-label="Filter by status"
            className="h-8.5 rounded-md border border-[#d1d5db] bg-white px-2.5 text-[12.5px] text-[#374151] outline-none focus:border-[#111827]"
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="trial">Trial</option>
            <option value="inactive">Suspended</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as "all" | BusinessCategory)
            }
            aria-label="Filter by Business Type"
            className="h-8.5 rounded-md border border-[#d1d5db] bg-white px-2.5 text-[12.5px] text-[#374151] outline-none focus:border-[#111827]"
          >
            <option value="all">All types</option>
            <option value="bakery">Bakery</option>
            <option value="gym">Gym</option>
            <option value="salon">Salon</option>
          </select>

          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value as "all" | PlanTier)}
            aria-label="Filter by tier"
            className="h-8.5 rounded-md border border-[#d1d5db] bg-white px-2.5 text-[12.5px] text-[#374151] outline-none focus:border-[#111827]"
          >
            <option value="all">All plans</option>
            <option value="normal">Normal</option>
            <option value="pro">Pro</option>
            <option value="super">Super</option>
          </select>

          <label className="ml-1 inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] text-[#525866]">
            <input
              type="checkbox"
              checked={showDemo}
              onChange={(e) => setShowDemo(e.target.checked)}
              className="rounded border-[#d1d5db] accent-[#111827]"
            />
            Include demos
          </label>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="cursor-pointer text-[12px] font-medium text-[#6b7280] underline underline-offset-2 hover:text-[#111827]"
            >
              Reset
            </button>
          )}
        </div>

        <span className="text-[12px] tabular-nums text-[#6b7280]">
          {filtered.length} {filtered.length === 1 ? "tenant" : "tenants"}
        </span>
      </div>

      {/* Crisp enterprise table (whole row opens detail drawer — Fitts's Law) */}
      <div className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[840px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#eceef2] bg-[#fafbfc] text-[11.5px] font-medium text-[#6b7280]">
                <th className="py-2.5 pl-5 pr-4 font-medium">Tenant</th>
                <th className="px-4 py-2.5 font-medium">Owner</th>
                <th className="px-4 py-2.5 font-medium">Type &amp; theme</th>
                <th className="px-4 py-2.5 font-medium">Plan</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Renewal</th>
                <th className="px-4 py-2.5 font-medium">Activity</th>
                <th className="py-2.5 pl-4 pr-5 text-right font-medium">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f3f5] text-[13px]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-[13px] text-[#6b7280]"
                  >
                    No tenants match these filters.
                  </td>
                </tr>
              ) : (
                filtered.map((tenant) => {
                  const template = getTemplate(
                    tenant.businessType,
                    tenant.themeSlug
                  );
                  const daysLeft = getDaysRemaining(
                    tenant.billing.subscriptionEndsOn
                  );

                  return (
                    <tr
                      key={tenant.id}
                      onClick={() => setSelectedTenantId(tenant.id)}
                      className="cursor-pointer transition-colors hover:bg-[#f9fafb]"
                    >
                      <td className="py-3 pl-5 pr-4">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[#111827]">
                            {tenant.businessName}
                          </span>
                          {tenant.isDemo && (
                            <span className="rounded bg-[#f3f4f6] px-1.5 py-[1px] text-[10.5px] font-medium text-[#6b7280]">
                              Demo
                            </span>
                          )}
                          {tenant.flaggedContent && (
                            <span
                              title="Flagged for content moderation"
                              className="h-2 w-2 rounded-full bg-[#d92d20]"
                            />
                          )}
                        </div>
                        <p className="font-mono text-[11.5px] text-[#6b7280]">
                          {tenant.subdomain}.elite.com
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-[#111827]">{tenant.ownerName}</p>
                        <p className="text-[11.5px] text-[#868c98]">
                          {tenant.ownerPhone}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-[#111827]">
                          {categoryLabels[tenant.businessType]}
                        </p>
                        <p className="text-[11.5px] text-[#868c98]">
                          {template?.name ?? tenant.themeSlug}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <PlanTierBadge tier={tenant.planTier} />
                      </td>
                      <td className="px-4 py-3">
                        <TenantStatusBadge status={tenant.status} />
                      </td>
                      <td className="px-4 py-3 tabular-nums">
                        <p className="text-[#111827]">
                          {formatShortDate(tenant.billing.subscriptionEndsOn)}
                        </p>
                        <p
                          className={`text-[11.5px] ${
                            daysLeft < 0
                              ? "font-medium text-[#b42318]"
                              : daysLeft <= 7
                                ? "font-medium text-[#92400e]"
                                : "text-[#868c98]"
                          }`}
                        >
                          {daysLeft < 0
                            ? `${Math.abs(daysLeft)}d overdue`
                            : `${daysLeft}d left`}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-[12px] text-[#6b7280]">
                        <p className="tabular-nums text-[#374151]">
                          {tenant.usage.enquiriesCount} enquiries
                        </p>
                        <p className="text-[11.5px] text-[#868c98]">
                          {formatRelativeTime(tenant.usage.lastLoginAt)}
                        </p>
                      </td>
                      <td
                        className="py-3 pl-4 pr-5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-2">
                          {!tenant.isDemo && (
                            <button
                              type="button"
                              onClick={() => setPayingTenant(tenant)}
                              className="cursor-pointer text-[12.5px] font-medium text-[#525866] hover:text-[#111827] hover:underline"
                            >
                              Record pay
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedTenantId(tenant.id)}
                            className="cursor-pointer rounded-md border border-[#e5e7eb] bg-white px-2.5 py-1 text-[12px] font-medium text-[#111827] hover:bg-[#f3f4f6]"
                          >
                            Manage
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedTenant && (
        <TenantDetailDrawer
          tenant={selectedTenant}
          onClose={() => setSelectedTenantId(null)}
          onOpenMarkPaid={(tenant) => setPayingTenant(tenant)}
        />
      )}

      {payingTenant && (
        <MarkPaidModal
          tenant={payingTenant}
          onClose={() => setPayingTenant(null)}
        />
      )}
    </div>
  );
}

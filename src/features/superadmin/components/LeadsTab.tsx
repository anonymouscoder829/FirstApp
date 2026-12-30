"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { categoryLabels, getTemplate } from "@/templates";
import type { BusinessCategory } from "@/types/template";
import { useSuperadmin } from "../context/SuperadminContext";
import { formatRelativeTime, formatShortDate } from "../lib/format";
import type { DemoLead, LeadStatus } from "../types";
import { LeadDetailDrawer } from "./LeadDetailDrawer";
import { LeadStatusBadge, PlanTierBadge } from "./StatusBadge";

interface LeadsTabProps {
  onConvertLead: (lead: DemoLead) => void;
  onInspectTenant: (tenantId: string) => void;
}

const STATUS_FILTERS: Array<{ id: "all" | LeadStatus; label: string }> = [
  { id: "all", label: "All" },
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "converted", label: "Converted" },
  { id: "closed", label: "Closed" },
];

function formatThemeLabel(raw: string | null): string | null {
  if (!raw || !raw.includes("/")) return null;
  const [cat, slug] = raw.split("/");
  if ((cat === "bakery" || cat === "gym" || cat === "salon") && slug) {
    return getTemplate(cat, slug)?.name ?? slug;
  }
  return slug || raw;
}

function isFollowUpOverdue(lead: DemoLead): boolean {
  if (!lead.followUpOn) return false;
  if (lead.status === "converted" || lead.status === "closed") return false;
  const today = new Date().toISOString().slice(0, 10);
  return lead.followUpOn < today;
}

export function LeadsTab({ onConvertLead, onInspectTenant }: LeadsTabProps) {
  const { state, loadingData } = useSuperadmin();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | LeadStatus>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const all = state.leads;
    return {
      new: all.filter((l) => l.status === "new").length,
      contacted: all.filter((l) => l.status === "contacted").length,
      converted: all.filter((l) => l.status === "converted").length,
      closed: all.filter((l) => l.status === "closed").length,
    };
  }, [state.leads]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.leads.filter((lead) => {
      if (statusFilter !== "all" && lead.status !== statusFilter) return false;
      if (typeFilter !== "all" && lead.businessTypeKey !== typeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.businessName.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q) ||
        lead.notes.toLowerCase().includes(q)
      );
    });
  }, [query, state.leads, statusFilter, typeFilter]);

  const selectedLead = useMemo(
    () => state.leads.find((l) => l.id === selectedLeadId) ?? null,
    [selectedLeadId, state.leads]
  );

  return (
    <div className="flex flex-col gap-5">
      {/* Hairline-divided KPI strip (click any status to filter) */}
      <div className="grid grid-cols-2 divide-x divide-y divide-[#eceef2] overflow-hidden rounded-xl border border-[#e6e8ec] bg-white lg:grid-cols-4 lg:divide-y-0">
        {(
          [
            {
              id: "new" as const,
              label: "New requests",
              value: counts.new,
              hint: "Awaiting first call",
            },
            {
              id: "contacted" as const,
              label: "Contacted",
              value: counts.contacted,
              hint: "Follow-up in progress",
            },
            {
              id: "converted" as const,
              label: "Converted",
              value: counts.converted,
              hint: "Onboarded as tenants",
            },
            {
              id: "closed" as const,
              label: "Closed",
              value: counts.closed,
              hint: "Not proceeding",
            },
          ] as const
        ).map((card) => {
          const active = statusFilter === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() =>
                setStatusFilter((prev) => (prev === card.id ? "all" : card.id))
              }
              className={cn(
                "cursor-pointer px-5 py-4 text-left transition-colors hover:bg-[#fafafa]",
                active && "bg-[#f8f9fb]"
              )}
            >
              <p className="text-[12px] font-medium text-[#6b7280]">
                {card.label}
              </p>
              <p className="mt-1.5 text-[26px] font-semibold leading-none tabular-nums tracking-[-0.025em] text-[#111827]">
                {card.value}
              </p>
              <p className="mt-1.5 text-[12px] text-[#868c98]">{card.hint}</p>
            </button>
          );
        })}
      </div>

      {/* Filters + table */}
      <section className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#eceef2] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          {/* Search */}
          <div className="relative w-full sm:max-w-[290px]">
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
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search business, owner or phone…"
              className="h-8.5 w-full rounded-md border border-[#e5e7eb] bg-[#fafbfc] pl-8 pr-3 text-[13px] text-[#111827] placeholder-[#9ca3af] outline-none transition-colors focus:border-[#111827] focus:bg-white"
            />
          </div>

          {/* Filter pills */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-md border border-[#e5e7eb] bg-[#f8f9fb] p-0.5">
              {STATUS_FILTERS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatusFilter(opt.id)}
                  className={cn(
                    "h-7 cursor-pointer rounded px-2.5 text-[12px] font-medium transition-colors",
                    statusFilter === opt.id
                      ? "bg-white text-[#111827] shadow-xs"
                      : "text-[#6b7280] hover:text-[#111827]"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by business type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-8 rounded-md border border-[#e5e7eb] bg-white px-2.5 text-[12px] font-medium text-[#374151] outline-none focus:border-[#111827]"
            >
              <option value="all">All types</option>
              <option value="bakery">Bakery</option>
              <option value="gym">Gym</option>
              <option value="salon">Salon</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        {/* Table body */}
        {loadingData && state.leads.length === 0 ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#d1d5db] border-t-[#111827]" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-[14px] font-medium text-[#111827]">
              {state.leads.length === 0
                ? "No demo requests yet"
                : "No leads match your filters"}
            </p>
            <p className="mt-1 text-[13px] text-[#6b7280]">
              {state.leads.length === 0
                ? "Business owners who submit the Book a Demo form on the landing page will appear here."
                : "Try clearing the search query or switching the status filter."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#eceef2] bg-[#fafbfc] text-[11.5px] font-medium text-[#6b7280]">
                  <th className="py-2.5 pl-5 pr-3 font-medium">
                    Business / Owner
                  </th>
                  <th className="px-3 py-2.5 font-medium">Phone</th>
                  <th className="px-3 py-2.5 font-medium">Interest</th>
                  <th className="px-3 py-2.5 font-medium">Follow-up</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="py-2.5 pl-3 pr-5 text-right font-medium">
                    Received
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1f3f5] text-[13px]">
                {filtered.map((lead) => {
                  const overdue = isFollowUpOverdue(lead);
                  const themeName = formatThemeLabel(lead.selectedThemeKey);
                  const btLabel =
                    lead.businessTypeKey === "bakery" ||
                    lead.businessTypeKey === "gym" ||
                    lead.businessTypeKey === "salon"
                      ? categoryLabels[lead.businessTypeKey as BusinessCategory]
                      : lead.businessTypeKey.charAt(0).toUpperCase() +
                        lead.businessTypeKey.slice(1);

                  return (
                    <tr
                      key={lead.id}
                      onClick={() => setSelectedLeadId(lead.id)}
                      className="cursor-pointer transition-colors hover:bg-[#f9fafb]"
                    >
                      <td className="py-3 pl-5 pr-3">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#f3f4f6] text-[12px] font-semibold text-[#111827]">
                            {(lead.businessName || lead.name)
                              .charAt(0)
                              .toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="truncate font-medium text-[#111827]">
                                {lead.businessName || lead.name}
                              </p>
                              {lead.source === "chatbot" && (
                                <span className="shrink-0 rounded bg-[#f3f4f6] px-1.5 py-[1px] text-[10px] font-medium text-[#4b5563]">
                                  Chatbot
                                </span>
                              )}
                            </div>
                            {lead.businessName && (
                              <p className="truncate text-[12px] text-[#6b7280]">
                                {lead.name}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 font-mono text-[12.5px] text-[#374151]">
                        {lead.phone}
                      </td>

                      <td className="px-3 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[#111827]">{btLabel}</span>
                          {themeName && (
                            <>
                              <span className="text-[#d1d5db]">·</span>
                              <span className="text-[#6b7280]">{themeName}</span>
                            </>
                          )}
                          {lead.selectedPlanTier && (
                            <PlanTierBadge tier={lead.selectedPlanTier} />
                          )}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 text-[12.5px] tabular-nums">
                        {lead.followUpOn ? (
                          <span
                            className={
                              overdue
                                ? "font-medium text-[#b42318]"
                                : "text-[#374151]"
                            }
                          >
                            {formatShortDate(lead.followUpOn)}
                            {overdue ? " (overdue)" : ""}
                          </span>
                        ) : (
                          <span className="text-[#9ca3af]">—</span>
                        )}
                      </td>

                      <td className="px-3 py-3">
                        <LeadStatusBadge status={lead.status} />
                      </td>

                      <td className="whitespace-nowrap py-3 pl-3 pr-5 text-right text-[12px] tabular-nums text-[#868c98]">
                        {formatRelativeTime(lead.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedLead && (
        <LeadDetailDrawer
          lead={selectedLead}
          onClose={() => setSelectedLeadId(null)}
          onConvertToTenant={(lead) => {
            setSelectedLeadId(null);
            onConvertLead(lead);
          }}
          onInspectTenant={(tenantId) => {
            setSelectedLeadId(null);
            onInspectTenant(tenantId);
          }}
        />
      )}
    </div>
  );
}

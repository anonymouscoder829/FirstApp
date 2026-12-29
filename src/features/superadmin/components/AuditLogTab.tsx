"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSuperadmin } from "../context/SuperadminContext";
import { formatRelativeTime, formatShortDate } from "../lib/format";
import { RoleBadge } from "./StatusBadge";

export function AuditLogTab() {
  const { state } = useSuperadmin();
  const searchRef = useRef<HTMLInputElement | null>(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "superuser" | "support">(
    "all"
  );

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
    return state.auditLog.filter((entry) => {
      if (roleFilter !== "all" && entry.actorRole !== roleFilter) return false;
      if (!q) return true;
      return (
        entry.action.toLowerCase().includes(q) ||
        entry.tenantLabel.toLowerCase().includes(q) ||
        entry.actorName.toLowerCase().includes(q) ||
        entry.metadata.toLowerCase().includes(q)
      );
    });
  }, [state.auditLog, search, roleFilter]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-[300px]">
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
              placeholder="Filter events, actors or tenants…"
              aria-label="Search audit log"
              className="h-8.5 w-full rounded-md border border-[#d1d5db] bg-white pl-8 pr-7 text-[13px] text-[#111827] placeholder-[#9ca3af] outline-none focus:border-[#111827]"
            />
            {!search && (
              <kbd className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 rounded border border-[#e5e7eb] bg-[#f9fafb] px-1 text-[10px] font-medium text-[#6b7280] sm:inline">
                /
              </kbd>
            )}
          </div>

          <select
            value={roleFilter}
            onChange={(e) =>
              setRoleFilter(e.target.value as "all" | "superuser" | "support")
            }
            aria-label="Filter by role"
            className="h-8.5 rounded-md border border-[#d1d5db] bg-white px-2.5 text-[12.5px] text-[#374151]"
          >
            <option value="all">All roles</option>
            <option value="superuser">Superuser</option>
            <option value="support">Support</option>
          </select>
        </div>

        <span className="text-[12px] tabular-nums text-[#6b7280]">
          {filtered.length} {filtered.length === 1 ? "event" : "events"}
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#eceef2] bg-[#fafbfc] text-[11.5px] font-medium text-[#6b7280]">
                <th className="py-2.5 pl-5 pr-4 font-medium">When</th>
                <th className="px-4 py-2.5 font-medium">Actor</th>
                <th className="px-4 py-2.5 font-medium">Event</th>
                <th className="px-4 py-2.5 font-medium">Target</th>
                <th className="py-2.5 pl-4 pr-5 font-medium">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f3f5] text-[13px]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-[#6b7280]"
                  >
                    No events match this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#f9fafb]">
                    <td className="py-3 pl-5 pr-4 tabular-nums">
                      <p className="text-[12.5px] text-[#111827]">
                        {formatRelativeTime(entry.timestamp)}
                      </p>
                      <p className="text-[11px] text-[#868c98]">
                        {formatShortDate(entry.timestamp)}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-[#111827]">
                          {entry.actorName}
                        </span>
                        <RoleBadge role={entry.actorRole} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-[#f3f4f6] px-1.5 py-[2px] font-mono text-[11.5px] text-[#1f2937]">
                        {entry.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#374151]">
                      {entry.tenantLabel}
                    </td>
                    <td className="py-3 pl-4 pr-5 text-[12.5px] text-[#6b7280]">
                      {entry.metadata}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

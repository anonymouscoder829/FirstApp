"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { businessLabels } from "../lib/labels";
import type { RequestStatus, TenantRequestItem } from "../types";
import { AdminButton, AdminCard, AdminDrawer, SectionHeader } from "./ui";

export function RequestsTab() {
  const { workspace, updateWorkspace } = useTenantAdmin();
  const [filter, setFilter] = useState<"all" | RequestStatus>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const items = useMemo(() => {
    if (!workspace) return [];
    if (filter === "all") return workspace.requests;
    return workspace.requests.filter((r) => r.status === filter);
  }, [workspace, filter]);

  if (!workspace) return null;

  const labels = businessLabels[workspace.businessType];
  const selected =
    workspace.requests.find((r) => r.id === selectedId) ?? null;

  function setStatus(id: string, status: RequestStatus) {
    updateWorkspace(
      (prev) => ({
        ...prev,
        requests: prev.requests.map((r) =>
          r.id === id ? { ...r, status } : r
        ),
      }),
      `Marked as ${status}`
    );
  }

  function handleDelete(id: string) {
    updateWorkspace(
      (prev) => ({
        ...prev,
        requests: prev.requests.filter((r) => r.id !== id),
      }),
      "Request deleted"
    );
    setSelectedId(null);
  }

  function whatsAppLink(req: TenantRequestItem) {
    const cleanPhone = req.phone.replace(/\D/g, "").slice(-10);
    const msg = encodeURIComponent(
      `Hi ${req.customerName}, thanks for reaching out to ${workspace!.businessName} regarding "${req.summary}".`
    );
    return `https://wa.me/91${cleanPhone}?text=${msg}`;
  }

  return (
    <div>
      <SectionHeader
        title={labels.requestsTitle}
        subtitle={labels.requestsSubtitle}
      />

      {/* Filter pills */}
      <div className="mb-5 flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: "All" },
            { id: "new", label: "New" },
            { id: "replied", label: "Replied" },
            { id: "done", label: "Done" },
          ] as const
        ).map((tab) => {
          const count =
            tab.id === "all"
              ? workspace.requests.length
              : workspace.requests.filter((r) => r.status === tab.id).length;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors",
                filter === tab.id
                  ? "border-[var(--adm-accent)] bg-[var(--adm-accent)] text-[var(--adm-accent-text)]"
                  : "border-[var(--adm-border)] bg-[var(--adm-surface)] text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
              )}
            >
              <span>{tab.label}</span>
              <span className="tabular-nums opacity-80">{count}</span>
            </button>
          );
        })}
      </div>

      {items.length === 0 ? (
        <AdminCard className="p-10 text-center text-[13.5px] text-[var(--adm-muted)]">
          No requests in this view yet.
        </AdminCard>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((req) => (
            <AdminCard
              key={req.id}
              className="flex flex-col gap-3 p-4 transition-colors hover:border-[var(--adm-accent)] sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <button
                type="button"
                onClick={() => setSelectedId(req.id)}
                className="min-w-0 flex-1 cursor-pointer text-left"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {req.status === "new" && (
                    <span className="h-2 w-2 rounded-full bg-[var(--adm-accent)]" />
                  )}
                  <span className="text-[15px] font-semibold text-[var(--adm-text)]">
                    {req.customerName}
                  </span>
                  <span className="rounded-full bg-[var(--adm-surface-alt)] px-2 py-0.5 text-[11px] font-medium text-[var(--adm-muted)]">
                    {req.typeLabel}
                  </span>
                  <span className="text-[12px] text-[var(--adm-muted)]">
                    {req.createdAt}
                  </span>
                </div>
                <p className="mt-1.5 text-[13.5px] text-[var(--adm-muted)]">
                  {req.summary}
                </p>
              </button>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <a
                  href={whatsAppLink(req)}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => {
                    if (req.status === "new") setStatus(req.id, "replied");
                  }}
                  className="inline-flex h-8.5 items-center justify-center rounded-[var(--adm-radius-sm)] bg-[var(--adm-accent)] px-3 text-[12.5px] font-semibold text-[var(--adm-accent-text)] hover:opacity-90"
                >
                  WhatsApp ↗
                </a>
                <AdminButton
                  variant="secondary"
                  size="sm"
                  onClick={() => setSelectedId(req.id)}
                >
                  Details
                </AdminButton>
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      {selected && (
        <AdminDrawer
          title={selected.customerName}
          subtitle={`${selected.typeLabel} · ${selected.createdAt}`}
          onClose={() => setSelectedId(null)}
          footer={
            <>
              <AdminButton
                variant="danger"
                size="sm"
                className="mr-auto"
                onClick={() => handleDelete(selected.id)}
              >
                Delete
              </AdminButton>
              <a
                href={whatsAppLink(selected)}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  if (selected.status === "new")
                    setStatus(selected.id, "replied");
                }}
                className="inline-flex h-9 items-center justify-center rounded-[var(--adm-radius-sm)] bg-[var(--adm-accent)] px-4 text-[13px] font-semibold text-[var(--adm-accent-text)] hover:opacity-90"
              >
                Reply on WhatsApp ↗
              </a>
            </>
          }
        >
          <div className="flex flex-col gap-5">
            <div>
              <p className="mb-1.5 text-[12px] font-medium text-[var(--adm-muted)]">
                Status
              </p>
              <div className="grid grid-cols-3 gap-1.5 rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-bg)] p-1">
                {(["new", "replied", "done"] as RequestStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatus(selected.id, st)}
                    className={cn(
                      "h-8 cursor-pointer rounded-[var(--adm-radius-sm)] text-[12.5px] font-semibold capitalize transition-colors",
                      selected.status === st
                        ? "bg-[var(--adm-accent)] text-[var(--adm-accent-text)]"
                        : "text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
                    )}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1 text-[12px] font-medium text-[var(--adm-muted)]">
                Message
              </p>
              <p className="text-[14px] leading-relaxed text-[var(--adm-text)]">
                {selected.summary}
              </p>
            </div>

            <dl className="divide-y divide-[var(--adm-border)] rounded-[var(--adm-radius)] border border-[var(--adm-border)]">
              <div className="flex justify-between px-4 py-2.5 text-[13px]">
                <dt className="text-[var(--adm-muted)]">Phone</dt>
                <dd className="font-semibold text-[var(--adm-text)]">
                  +91 {selected.phone}
                </dd>
              </div>
              {Object.entries(selected.details).map(([k, v]) => (
                <div
                  key={k}
                  className="flex justify-between gap-4 px-4 py-2.5 text-[13px]"
                >
                  <dt className="text-[var(--adm-muted)]">{k}</dt>
                  <dd className="text-right font-medium text-[var(--adm-text)]">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </AdminDrawer>
      )}
    </div>
  );
}

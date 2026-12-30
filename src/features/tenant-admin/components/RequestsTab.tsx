"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { businessLabels } from "../lib/labels";
import type { RequestStatus, TenantRequestItem } from "../types";
import {
  AdminButton,
  AdminCard,
  AdminDrawer,
  ConfirmDialog,
  EmptyState,
  SectionHeader,
  StatusPill,
  inputCls,
  textareaCls,
} from "./ui";

function formatDateTime(raw: string): string {
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function buildWhatsAppLink(businessName: string, req: TenantRequestItem): string {
  const digits = req.phone.replace(/\D/g, "");
  const normalized = digits.length > 10 ? digits : `91${digits}`;
  const msg = encodeURIComponent(
    `Hi ${req.customerName}, thanks for reaching out to ${businessName} regarding "${req.summary}".`
  );
  return `https://wa.me/${normalized}?text=${msg}`;
}

function statusTone(status: RequestStatus): "accent" | "ok" | "neutral" | "warn" {
  if (status === "new") return "accent";
  if (status === "replied") return "warn";
  if (status === "done") return "ok";
  return "neutral";
}

export function RequestsTab() {
  const { workspace, tenantApi, patchWorkspace, showToast, locale, t } =
    useTenantAdmin();
  const [filter, setFilter] = useState<"all" | RequestStatus>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<TenantRequestItem | null>(null);

  const items = useMemo(() => {
    if (!workspace) return [];
    const base =
      filter === "all"
        ? workspace.requests.filter((r) => r.status !== "archived")
        : workspace.requests.filter((r) => r.status === filter);
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (r) =>
        r.customerName.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        r.summary.toLowerCase().includes(q)
    );
  }, [workspace, filter, query]);

  const selected = useMemo(() => {
    if (!workspace) return null;
    return (
      workspace.requests.find((r) => r.id === selectedId) ??
      items[0] ??
      null
    );
  }, [workspace, selectedId, items]);

  useEffect(() => {
    setNoteDraft(selected?.internalNote ?? "");
  }, [selected?.id, selected?.internalNote]);

  if (!workspace) return null;
  const labels = businessLabels[workspace.businessType];

  async function setStatus(id: string, status: RequestStatus) {
    setBusyId(id);
    try {
      const updated = await tenantApi<TenantRequestItem>(
        `/api/tenant/requests/${id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );
      patchWorkspace((prev) => ({
        ...prev,
        requests: prev.requests.map((r) => (r.id === id ? updated : r)),
      }));
      showToast(`Marked as ${status}`);
    } catch {
      // Handled by tenantApi
    } finally {
      setBusyId(null);
    }
  }

  async function saveInternalNote(id: string) {
    setBusyId(id);
    try {
      const updated = await tenantApi<TenantRequestItem>(
        `/api/tenant/requests/${id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ internalNote: noteDraft.trim() }),
        }
      );
      patchWorkspace((prev) => ({
        ...prev,
        requests: prev.requests.map((r) => (r.id === id ? updated : r)),
      }));
      showToast("Internal note saved");
    } catch {
      // Handled by tenantApi
    } finally {
      setBusyId(null);
    }
  }

  async function executeDelete() {
    if (!confirmDelete) return;
    const id = confirmDelete.id;
    setBusyId(id);
    try {
      await tenantApi(`/api/tenant/requests/${id}`, { method: "DELETE" });
      patchWorkspace((prev) => ({
        ...prev,
        requests: prev.requests.filter((r) => r.id !== id),
      }));
      setConfirmDelete(null);
      setMobileDrawerOpen(false);
      if (selectedId === id) setSelectedId(null);
      showToast("Enquiry deleted");
    } catch {
      // Handled
    } finally {
      setBusyId(null);
    }
  }

  function statusLabel(st: RequestStatus): string {
    if (st === "new") return t("statusNew");
    if (st === "replied") return t("statusReplied");
    if (st === "done") return t("statusDone");
    return t("statusArchived");
  }

  function renderDetail(req: TenantRequestItem) {
    const cleanPhone = req.phone.replace(/\D/g, "");
    const isBusy = busyId === req.id;

    return (
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[17px] font-semibold text-[var(--adm-text)]">
                {req.customerName}
              </h2>
              <StatusPill tone={statusTone(req.status)}>
                {statusLabel(req.status)}
              </StatusPill>
            </div>
            <p className="mt-0.5 text-[12px] text-[var(--adm-muted)]">
              {req.typeLabel} · {formatDateTime(req.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {cleanPhone && (
              <a
                href={`tel:${cleanPhone}`}
                className="inline-flex h-8 items-center rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-[12.5px] font-medium text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)]"
              >
                {t("callBtn")}
              </a>
            )}
            <a
              href={buildWhatsAppLink(workspace!.businessName, req)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                if (req.status === "new") void setStatus(req.id, "replied");
              }}
              className="inline-flex min-h-8 items-center rounded-[var(--adm-radius-sm)] bg-[var(--adm-accent)] px-3 py-1.5 text-[12.5px] font-semibold leading-snug text-[var(--adm-accent-text)] hover:brightness-95"
            >
              {t("replyWhatsApp")}
            </a>
          </div>
        </div>

        {/* Status segmented control */}
        <div>
          <p className="mb-1.5 text-[11.5px] font-medium text-[var(--adm-muted)]">
            {t("updateStatus")}
          </p>
          <div className="grid grid-cols-4 gap-1 rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-bg)] p-1">
            {(["new", "replied", "done", "archived"] as RequestStatus[]).map((st) => (
              <button
                key={st}
                type="button"
                disabled={isBusy}
                onClick={() => void setStatus(req.id, st)}
                className={cn(
                  "min-h-7 cursor-pointer rounded-[6px] px-1 py-1 text-[12px] font-medium leading-snug transition-colors disabled:opacity-50",
                  req.status === st
                    ? "bg-[var(--adm-surface)] font-semibold text-[var(--adm-text)] shadow-xs"
                    : "text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
                )}
              >
                {statusLabel(st)}
              </button>
            ))}
          </div>
        </div>

        {/* Message body */}
        <div className="rounded-[var(--adm-radius)] border border-[var(--adm-border)] bg-[var(--adm-bg)] p-4">
          <p className="text-[13.5px] leading-[1.6] text-[var(--adm-text)]">
            {req.summary}
          </p>
        </div>

        {/* Metadata */}
        <dl className="divide-y divide-[var(--adm-border-subtle)] rounded-[var(--adm-radius)] border border-[var(--adm-border)]">
          <div className="flex justify-between gap-4 px-4 py-2.5 text-[12.5px]">
            <dt className="text-[var(--adm-muted)]">{t("phoneLabel")}</dt>
            <dd className="font-medium tabular-nums text-[var(--adm-text)]">
              {req.phone}
            </dd>
          </div>
          {Object.entries(req.details).map(([k, v]) => (
            <div
              key={k}
              className="flex justify-between gap-4 px-4 py-2.5 text-[12.5px]"
            >
              <dt className="capitalize text-[var(--adm-muted)]">{k}</dt>
              <dd className="text-right font-medium text-[var(--adm-text)]">
                {v}
              </dd>
            </div>
          ))}
        </dl>

        {/* Internal note */}
        <div className="flex flex-col gap-2">
          <label
            htmlFor="req-note-input"
            className="text-[12px] font-medium text-[var(--adm-muted)]"
          >
            {t("teamNoteLabel")}
          </label>
          <textarea
            id="req-note-input"
            rows={3}
            maxLength={1000}
            placeholder="e.g. Confirmed pickup for Friday 5 PM"
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            className={textareaCls}
          />
          <div className="flex items-center justify-between pt-1">
            <AdminButton
              variant="ghost"
              size="sm"
              disabled={isBusy}
              className="text-[var(--adm-danger-text)]"
              onClick={() => setConfirmDelete(req)}
            >
              {t("deleteEnquiry")}
            </AdminButton>
            <AdminButton
              variant="secondary"
              size="sm"
              disabled={
                isBusy || noteDraft.trim() === (req.internalNote ?? "").trim()
              }
              onClick={() => void saveInternalNote(req.id)}
            >
              {isBusy ? t("saving") : t("saveNote")}
            </AdminButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <SectionHeader
        title={locale === "en" ? labels.requestsTitle : t("navInbox")}
        subtitle={labels.requestsSubtitle}
      />

      {/* Search + Filter Bar */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: t("statusActive") },
              { id: "new", label: t("statusNew") },
              { id: "replied", label: t("statusReplied") },
              { id: "done", label: t("statusDone") },
              { id: "archived", label: t("statusArchived") },
            ] as const
          ).map((tab) => {
            const count =
              tab.id === "all"
                ? workspace.requests.filter((r) => r.status !== "archived").length
                : workspace.requests.filter((r) => r.status === tab.id).length;
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-[12px] font-medium transition-colors",
                  active
                    ? "border-[var(--adm-accent-border)] bg-[var(--adm-accent-soft)] font-semibold text-[var(--adm-accent-ink)]"
                    : "border-[var(--adm-border)] bg-[var(--adm-surface)] text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
                )}
              >
                <span>{tab.label}</span>
                <span className="tabular-nums opacity-75">{count}</span>
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("inboxSearchPlaceholder")}
          className={cn(inputCls, "sm:max-w-[240px]")}
        />
      </div>

      {items.length === 0 ? (
        <EmptyState
          title={t("inboxEmptyTitle")}
          description={t("inboxEmptyDesc")}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[0.95fr_1.35fr]">
          {/* Left Queue List */}
          <AdminCard className="overflow-hidden lg:self-start">
            <ul className="divide-y divide-[var(--adm-border-subtle)] lg:max-h-[620px] lg:overflow-y-auto">
              {items.map((req) => {
                const isSelected = selected?.id === req.id;
                return (
                  <li key={req.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(req.id);
                        if (window.innerWidth < 1024) setMobileDrawerOpen(true);
                      }}
                      className={cn(
                        "relative flex w-full cursor-pointer flex-col gap-1 px-4 py-3.5 text-left transition-colors",
                        isSelected
                          ? "bg-[var(--adm-accent-soft)]"
                          : "hover:bg-[var(--adm-surface-hover)]"
                      )}
                    >
                      {isSelected && (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-2 left-0 top-2 w-[2.5px] rounded-full bg-[var(--adm-accent)]"
                        />
                      )}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          {req.status === "new" && (
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--adm-accent)]" />
                          )}
                          <span className="truncate text-[13.5px] font-semibold text-[var(--adm-text)]">
                            {req.customerName}
                          </span>
                        </div>
                        <span className="shrink-0 text-[11px] tabular-nums text-[var(--adm-muted)]">
                          {formatDateTime(req.createdAt)}
                        </span>
                      </div>
                      <p className="line-clamp-2 text-[12.5px] leading-[1.45] text-[var(--adm-muted)]">
                        {req.summary}
                      </p>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[var(--adm-muted)]">
                        <span>{req.typeLabel}</span>
                        <span>·</span>
                        <span>{statusLabel(req.status)}</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </AdminCard>

          {/* Right Split-Pane Detail Inspector (Desktop) */}
          <AdminCard className="hidden p-5 lg:block lg:self-start">
            {selected ? renderDetail(selected) : null}
          </AdminCard>
        </div>
      )}

      {/* Mobile Drawer Inspector */}
      {mobileDrawerOpen && selected && (
        <AdminDrawer
          title={selected.customerName}
          subtitle={`${selected.typeLabel} · ${formatDateTime(selected.createdAt)}`}
          onClose={() => setMobileDrawerOpen(false)}
        >
          {renderDetail(selected)}
        </AdminDrawer>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete customer enquiry?"
        description={`This permanently deletes the enquiry from ${confirmDelete?.customerName ?? "this customer"}. This cannot be undone.`}
        confirmLabel={t("deleteEnquiry")}
        cancelLabel={t("cancel")}
        busy={busyId === confirmDelete?.id}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => void executeDelete()}
      />
    </div>
  );
}

"use client";

import { FormEvent, useState } from "react";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { businessLabels } from "../lib/labels";
import type { TenantScheduleRow } from "../types";
import {
  AdminButton,
  AdminCard,
  ConfirmDialog,
  EmptyState,
  SectionHeader,
  inputCls,
  labelCls,
} from "./ui";

export function ScheduleTab() {
  const { workspace, tenantApi, patchWorkspace, showToast } = useTenantAdmin();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<TenantScheduleRow | null>(null);
  const [dayOrLabel, setDayOrLabel] = useState("");
  const [timeRange, setTimeRange] = useState("");
  const [detail, setDetail] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  if (!workspace) return null;
  const labels = businessLabels[workspace.businessType];

  function startEdit(row: TenantScheduleRow) {
    setEditingId(row.id);
    setDayOrLabel(row.dayOrLabel);
    setTimeRange(row.timeRange);
    setDetail(row.detail);
  }

  function resetForm() {
    setEditingId(null);
    setDayOrLabel("");
    setTimeRange("");
    setDetail("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!dayOrLabel.trim() || !timeRange.trim()) return;

    setSaving(true);
    try {
      const payload = {
        dayOrLabel: dayOrLabel.trim(),
        timeRange: timeRange.trim(),
        detail: detail.trim(),
      };

      if (editingId) {
        const updated = await tenantApi<TenantScheduleRow>(
          `/api/tenant/schedule/${editingId}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
        patchWorkspace((prev) => ({
          ...prev,
          schedule: prev.schedule.map((r) => (r.id === editingId ? updated : r)),
        }));
        showToast("Schedule row updated");
      } else {
        const created = await tenantApi<TenantScheduleRow>(
          "/api/tenant/schedule",
          {
            method: "POST",
            body: JSON.stringify({
              ...payload,
              position: workspace!.schedule.length,
              enabled: true,
            }),
          }
        );
        patchWorkspace((prev) => ({
          ...prev,
          schedule: [...prev.schedule, created],
        }));
        showToast("Schedule row added");
      }
      resetForm();
    } catch {
      // Handled
    } finally {
      setSaving(false);
    }
  }

  async function executeDelete() {
    if (!confirmDelete) return;
    const row = confirmDelete;
    setBusyId(row.id);
    try {
      await tenantApi(`/api/tenant/schedule/${row.id}`, { method: "DELETE" });
      patchWorkspace((prev) => ({
        ...prev,
        schedule: prev.schedule.filter((r) => r.id !== row.id),
      }));
      if (editingId === row.id) resetForm();
      setConfirmDelete(null);
      showToast("Removed slot");
    } catch {
      // Handled
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <SectionHeader
        title={labels.scheduleTitle}
        subtitle={labels.scheduleSubtitle}
      />

      {workspace.schedule.length === 0 ? (
        <EmptyState
          title="No timing slots added yet"
          description="Use the form below to publish your opening hours or class batches."
        />
      ) : (
        <AdminCard className="overflow-hidden">
          <ul className="divide-y divide-[var(--adm-border-subtle)]">
            {workspace.schedule.map((row) => (
              <li
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--adm-surface-hover)] sm:px-5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[13.5px] font-semibold text-[var(--adm-text)]">
                      {row.dayOrLabel}
                    </span>
                    <span className="text-[12.5px] font-semibold tabular-nums text-[var(--adm-accent-ink)]">
                      {row.timeRange}
                    </span>
                  </div>
                  {row.detail && (
                    <p className="mt-0.5 text-[12px] text-[var(--adm-muted)]">
                      {row.detail}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <AdminButton
                    variant="ghost"
                    size="sm"
                    onClick={() => startEdit(row)}
                  >
                    Edit
                  </AdminButton>
                  <AdminButton
                    variant="ghost"
                    size="sm"
                    disabled={busyId === row.id}
                    className="text-[var(--adm-danger-text)]"
                    onClick={() => setConfirmDelete(row)}
                  >
                    Delete
                  </AdminButton>
                </div>
              </li>
            ))}
          </ul>
        </AdminCard>
      )}

      <AdminCard className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[14px] font-semibold text-[var(--adm-text)]">
            {editingId ? "Edit timing slot" : labels.addScheduleLabel}
          </h2>
          {editingId && (
            <AdminButton variant="ghost" size="sm" onClick={resetForm}>
              Cancel edit
            </AdminButton>
          )}
        </div>
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <div>
            <label htmlFor="sch-day" className={labelCls}>
              Day / label
            </label>
            <input
              id="sch-day"
              required
              maxLength={80}
              placeholder={
                workspace.businessType === "gym"
                  ? "e.g. Mon · Wed · Fri"
                  : "e.g. Sunday"
              }
              value={dayOrLabel}
              onChange={(e) => setDayOrLabel(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="sch-time" className={labelCls}>
              Time
            </label>
            <input
              id="sch-time"
              required
              maxLength={80}
              placeholder="e.g. 6:30 AM – 7:30 AM"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="sch-note" className={labelCls}>
              Note (optional)
            </label>
            <input
              id="sch-note"
              maxLength={300}
              placeholder="Short helpful detail"
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
          <div className="sm:col-span-3 sm:flex sm:justify-end">
            <AdminButton type="submit" disabled={saving}>
              {saving
                ? "Saving…"
                : editingId
                  ? "Save changes"
                  : `+ ${labels.addScheduleLabel}`}
            </AdminButton>
          </div>
        </form>
      </AdminCard>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Remove timing slot?"
        description={`"${confirmDelete?.dayOrLabel ?? ""}" will be removed from your schedule.`}
        confirmLabel="Remove"
        busy={busyId === confirmDelete?.id}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => void executeDelete()}
      />
    </div>
  );
}

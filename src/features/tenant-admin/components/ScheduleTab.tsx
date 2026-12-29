"use client";

import { FormEvent, useState } from "react";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { businessLabels } from "../lib/labels";
import {
  AdminButton,
  AdminCard,
  SectionHeader,
  inputCls,
  labelCls,
} from "./ui";

export function ScheduleTab() {
  const { workspace, updateWorkspace } = useTenantAdmin();
  const [dayOrLabel, setDayOrLabel] = useState("");
  const [timeRange, setTimeRange] = useState("");
  const [detail, setDetail] = useState("");

  if (!workspace) return null;
  const labels = businessLabels[workspace.businessType];

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!dayOrLabel.trim() || !timeRange.trim()) return;
    updateWorkspace(
      (prev) => ({
        ...prev,
        schedule: [
          ...prev.schedule,
          {
            id: `sch-${Date.now()}`,
            dayOrLabel: dayOrLabel.trim(),
            timeRange: timeRange.trim(),
            detail: detail.trim(),
          },
        ],
      }),
      "Schedule row added"
    );
    setDayOrLabel("");
    setTimeRange("");
    setDetail("");
  }

  return (
    <div>
      <SectionHeader
        title={labels.scheduleTitle}
        subtitle={labels.scheduleSubtitle}
      />

      <div className="mb-5 flex flex-col gap-3">
        {workspace.schedule.map((row) => (
          <AdminCard
            key={row.id}
            className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5"
          >
            <div>
              <p className="text-[15px] font-bold text-[var(--adm-text)]">
                {row.dayOrLabel}
              </p>
              <p className="mt-0.5 text-[13px] font-semibold text-[var(--adm-accent)]">
                {row.timeRange}
              </p>
              {row.detail && (
                <p className="mt-1 text-[12.5px] text-[var(--adm-muted)]">
                  {row.detail}
                </p>
              )}
            </div>
            <AdminButton
              variant="ghost"
              size="sm"
              className="text-[var(--adm-danger-text)]"
              onClick={() =>
                updateWorkspace(
                  (prev) => ({
                    ...prev,
                    schedule: prev.schedule.filter((r) => r.id !== row.id),
                  }),
                  "Removed slot"
                )
              }
            >
              Remove
            </AdminButton>
          </AdminCard>
        ))}
      </div>

      <AdminCard className="p-5">
        <h2 className="mb-3 text-[15px] font-bold text-[var(--adm-text)] [font-family:var(--adm-heading-font)]">
          {labels.addScheduleLabel}
        </h2>
        <form
          onSubmit={handleAdd}
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <div>
            <label htmlFor="sch-day" className={labelCls}>
              Day / label
            </label>
            <input
              id="sch-day"
              required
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
              placeholder="Short helpful detail"
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
          <div className="sm:col-span-3 sm:flex sm:justify-end">
            <AdminButton type="submit">+ {labels.addScheduleLabel}</AdminButton>
          </div>
        </form>
      </AdminCard>
    </div>
  );
}

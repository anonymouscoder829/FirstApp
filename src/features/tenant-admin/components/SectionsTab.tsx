"use client";

import { useTenantAdmin } from "../context/TenantAdminContext";
import { AdminCard, AdminSwitch, SectionHeader } from "./ui";

export function SectionsTab() {
  const { workspace, updateWorkspace } = useTenantAdmin();
  if (!workspace) return null;

  function moveSection(index: number, delta: -1 | 1) {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= workspace!.sections.length) return;
    updateWorkspace((prev) => {
      const copy = [...prev.sections];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return { ...prev, sections: copy };
    }, "Section order updated");
  }

  function toggleSection(id: string) {
    updateWorkspace(
      (prev) => ({
        ...prev,
        sections: prev.sections.map((s) =>
          s.id === id ? { ...s, enabled: !s.enabled } : s
        ),
      }),
      "Section visibility updated"
    );
  }

  return (
    <div>
      <SectionHeader
        title="Page Sections"
        subtitle="Turn sections on or off and arrange the order customers see on your home page."
      />

      <div className="flex flex-col gap-2.5">
        {workspace.sections.map((sec, idx) => (
          <AdminCard
            key={sec.id}
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:flex-nowrap sm:px-5"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--adm-surface-alt)] text-[12px] font-bold tabular-nums text-[var(--adm-muted)]">
                {idx + 1}
              </span>
              <div className="min-w-0">
                <p
                  className={
                    sec.enabled
                      ? "text-[14.5px] font-semibold text-[var(--adm-text)]"
                      : "text-[14.5px] font-medium text-[var(--adm-muted)] line-through"
                  }
                >
                  {sec.title}
                </p>
                <p className="text-[12.5px] text-[var(--adm-muted)]">
                  {sec.description}
                </p>
              </div>
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-2">
              <button
                type="button"
                disabled={idx === 0}
                onClick={() => moveSection(idx, -1)}
                aria-label={`Move ${sec.title} up`}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-bg)] text-[var(--adm-text)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                ↑
              </button>
              <button
                type="button"
                disabled={idx === workspace.sections.length - 1}
                onClick={() => moveSection(idx, 1)}
                aria-label={`Move ${sec.title} down`}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-bg)] text-[var(--adm-text)] disabled:cursor-not-allowed disabled:opacity-35"
              >
                ↓
              </button>
              <div className="ml-2">
                <AdminSwitch
                  checked={sec.enabled}
                  onChange={() => toggleSection(sec.id)}
                  label={`Show ${sec.title}`}
                />
              </div>
            </div>
          </AdminCard>
        ))}
      </div>
    </div>
  );
}

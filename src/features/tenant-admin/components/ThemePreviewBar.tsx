"use client";

import { categoryLabels, categoryOrder, templatesByCategory } from "@/templates";
import { useTenantAdmin } from "../context/TenantAdminContext";
import type { BusinessCategory } from "@/types/template";

/**
 * Compact demo-only bar letting you test how the entire admin panel
 * transforms across Bakery / Gym / Salon and all 9 real themes.
 */
export function ThemePreviewBar() {
  const { workspace, switchDemoCategory, switchPreviewTheme } = useTenantAdmin();
  if (!workspace) return null;

  const themes = templatesByCategory[workspace.businessType];

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--adm-border)] bg-[var(--adm-surface-alt)] px-4 py-1.5 text-[12px] text-[var(--adm-text)] sm:px-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium text-[var(--adm-muted)]">
          Theme preview:
        </span>
        <select
          aria-label="Switch demo Business Type"
          value={workspace.businessType}
          onChange={(e) =>
            switchDemoCategory(e.target.value as BusinessCategory)
          }
          className="h-6.5 cursor-pointer rounded border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2 text-[11.5px] font-medium text-[var(--adm-text)] outline-none"
        >
          {categoryOrder.map((cat) => (
            <option key={cat} value={cat}>
              {categoryLabels[cat]}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1">
          {themes.map((tpl) => {
            const active = workspace.themeSlug === tpl.slug;
            return (
              <button
                key={tpl.slug}
                type="button"
                onClick={() => switchPreviewTheme(tpl.slug)}
                className={
                  active
                    ? "inline-flex h-6.5 cursor-pointer items-center gap-1.5 rounded border border-[var(--adm-accent)] bg-[var(--adm-surface)] px-2 text-[11.5px] font-semibold text-[var(--adm-text)]"
                    : "inline-flex h-6.5 cursor-pointer items-center gap-1.5 rounded border border-transparent px-2 text-[11.5px] text-[var(--adm-muted)] hover:bg-[var(--adm-surface)] hover:text-[var(--adm-text)]"
                }
              >
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/20"
                  style={{ backgroundColor: tpl.colors.accent }}
                />
                <span className="hidden sm:inline">{tpl.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <span className="hidden text-[11px] text-[var(--adm-muted)] md:inline">
        Admin UI automatically matches your shop theme
      </span>
    </div>
  );
}

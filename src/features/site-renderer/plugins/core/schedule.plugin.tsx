import type { SectionComponentProps, SectionPlugin } from "../../engine/types";

function ScheduleSection({ ctx, config }: SectionComponentProps) {
  const { storefront, brand } = ctx;
  const rows = storefront.schedule;

  return (
    <section
      id="schedule"
      className="scroll-mt-20 border-b border-[var(--tpl-border)] bg-[var(--tpl-surface)] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[clamp(1.6rem,2.8vw,2.2rem)] leading-tight [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)] [letter-spacing:var(--tpl-letter-spacing)] [text-transform:var(--tpl-heading-transform)]">
              {config.label}
            </h2>
            {brand.orderCutoffNote && (
              <p className="mt-2 text-[14px] font-medium text-[var(--tpl-accent)]">
                {brand.orderCutoffNote}
              </p>
            )}
          </div>
        </div>

        <div className="divide-y divide-[var(--tpl-border)] rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-bg)]">
          {rows.map((row) => (
            <div
              key={row.id}
              className="grid grid-cols-1 gap-1.5 px-5 py-4 sm:grid-cols-[200px_200px_1fr] sm:items-center sm:gap-4"
            >
              <span className="text-[14px] font-semibold text-[var(--tpl-text)]">
                {row.dayOrLabel}
              </span>
              <span className="text-[13.5px] font-medium tabular-nums text-[var(--tpl-accent)]">
                {row.timeRange}
              </span>
              <span className="text-[13.5px] text-[var(--tpl-muted)]">
                {row.detail || "—"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export const schedulePlugin: SectionPlugin = {
  key: "schedule",
  scope: "core",
  anchorId: "schedule",
  navLabel: "Schedule",
  showInNav: false,
  hasContent: (ctx) => ctx.storefront.schedule.length > 0,
  Component: ScheduleSection,
};

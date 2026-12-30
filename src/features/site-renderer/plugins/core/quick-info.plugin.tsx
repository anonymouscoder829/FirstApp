import { buildTelHref } from "../../engine/sanitize";
import type { SectionComponentProps, SectionPlugin } from "../../engine/types";

function QuickInfoSection({ ctx }: SectionComponentProps) {
  const { brand, copy } = ctx;
  const telHref = buildTelHref(brand.primaryPhone);

  const items = [
    brand.hours ? { label: "Hours", value: brand.hours, href: "#schedule" } : null,
    brand.address
      ? { label: "Location", value: brand.address, href: "#contact" }
      : null,
    brand.primaryPhone
      ? { label: "Call us", value: brand.primaryPhone, href: telHref ?? "#contact" }
      : null,
    {
      label: copy.quickInfoNote,
      value: brand.orderCutoffNote || copy.primaryCta,
      href: "#contact",
    },
  ].filter(Boolean) as Array<{ label: string; value: string; href: string }>;

  return (
    <section
      aria-label="Quick business information"
      className="border-b border-[var(--tpl-border)] bg-[var(--tpl-surface)]"
    >
      <div className="mx-auto grid max-w-[1160px] grid-cols-1 divide-y divide-[var(--tpl-border)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {items.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className="flex flex-col gap-0.5 px-5 py-4 transition-colors hover:bg-[var(--tpl-surface-alt)] sm:px-6"
          >
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--tpl-muted)]">
              {item.label}
            </span>
            <span className="truncate text-[13.5px] font-medium text-[var(--tpl-text)]">
              {item.value}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

export const quickInfoPlugin: SectionPlugin = {
  key: "quick_info",
  scope: "core",
  hasContent: (ctx) =>
    Boolean(ctx.brand.hours || ctx.brand.address || ctx.brand.primaryPhone),
  Component: QuickInfoSection,
};

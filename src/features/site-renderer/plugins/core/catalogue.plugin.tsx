"use client";

import { useMemo, useState } from "react";
import type { SectionComponentProps, SectionPlugin } from "../../engine/types";

function CatalogueSection({ ctx, config }: SectionComponentProps) {
  const { storefront, template, copy } = ctx;
  const items = storefront.catalogue;
  const variant = template.layout.catalog;

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((item) => item.category)));
    return unique;
  }, [items]);

  const [activeCategory, setActiveCategory] = useState<string>(
    categories[0] ?? "All"
  );

  const visibleItems =
    variant === "tabs" && activeCategory !== "All"
      ? items.filter((item) => item.category === activeCategory)
      : items;

  const renderAttributes = (item: (typeof items)[number]) => {
    const attrValues = item.attributes
      ? Object.values(item.attributes).filter(Boolean)
      : [item.weight, item.dietaryTag, item.cycle, item.duration].filter(Boolean);
    const meta = Array.from(new Set(attrValues));
    if (meta.length === 0) return null;
    return (
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {meta.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-[var(--tpl-border)] bg-[var(--tpl-surface-alt)] px-2 py-0.5 text-[11px] font-medium text-[var(--tpl-text)]"
          >
            {tag}
          </span>
        ))}
      </div>
    );
  };

  return (
    <section
      id="catalogue"
      className="scroll-mt-20 border-b border-[var(--tpl-border)] bg-[var(--tpl-bg)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[clamp(1.7rem,3vw,2.4rem)] leading-tight [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)] [letter-spacing:var(--tpl-letter-spacing)] [text-transform:var(--tpl-heading-transform)]">
              {config.label || copy.catalogueHeading}
            </h2>
            <p className="mt-2 max-w-[540px] text-[14.5px] text-[var(--tpl-muted)]">
              {config.description || copy.catalogueSubheading}
            </p>
          </div>
        </div>

        {/* Category tabs when template uses `tabs` variant */}
        {variant === "tabs" && categories.length > 1 && (
          <div className="mb-7 flex flex-wrap gap-2" role="tablist">
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat)}
                  className={`h-9 cursor-pointer rounded-full px-4 text-[13px] font-medium transition-colors ${
                    active
                      ? "bg-[var(--tpl-accent)] text-[var(--tpl-accent-text)]"
                      : "border border-[var(--tpl-border)] bg-[var(--tpl-surface)] text-[var(--tpl-muted)] hover:text-[var(--tpl-text)]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {variant === "list" ? (
          <div className="divide-y divide-[var(--tpl-border)] rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)]">
            {visibleItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-start sm:gap-6"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[15.5px] font-semibold text-[var(--tpl-text)]">
                      {item.name}
                    </h3>
                    {item.badge && (
                      <span className="rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--tpl-accent-text)]">
                        {item.badge}
                      </span>
                    )}
                    <span className="text-[12px] text-[var(--tpl-muted)]">
                      {item.category}
                    </span>
                  </div>
                  {item.description && (
                    <p className="mt-1 text-[13.5px] text-[var(--tpl-muted)]">
                      {item.description}
                    </p>
                  )}
                  {renderAttributes(item)}
                </div>
                <span className="shrink-0 text-[15.5px] font-semibold tabular-nums text-[var(--tpl-text)]">
                  {item.price}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--tpl-muted)]">
                      {item.category}
                    </span>
                    {item.badge && (
                      <span className="rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--tpl-accent-text)]">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-[16.5px] font-semibold leading-snug text-[var(--tpl-text)]">
                    {item.name}
                  </h3>
                  {item.description && (
                    <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[var(--tpl-muted)]">
                      {item.description}
                    </p>
                  )}
                  {renderAttributes(item)}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--tpl-border)] pt-3.5">
                  <span className="text-[16px] font-semibold tabular-nums text-[var(--tpl-text)]">
                    {item.price}
                  </span>
                  <a
                    href="#contact"
                    className="text-[12.5px] font-semibold text-[var(--tpl-accent)] hover:underline"
                  >
                    Enquire →
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export const cataloguePlugin: SectionPlugin = {
  key: "catalogue",
  scope: "core",
  anchorId: "catalogue",
  navLabel: "Offerings",
  showInNav: true,
  hasContent: (ctx) => ctx.storefront.catalogue.length > 0,
  Component: CatalogueSection,
};

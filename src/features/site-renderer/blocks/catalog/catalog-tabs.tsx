"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import type { BlockProps } from "../props";
import { blockClasses } from "../styles";

export default function CatalogTabs({ data }: BlockProps) {
  const categories = useMemo(
    () => Array.from(new Set(data.items.map((item) => item.category))),
    [data.items]
  );

  const [activeCategory, setActiveCategory] = useState<string>(
    categories[0] ?? ""
  );

  const filteredItems = useMemo(
    () => data.items.filter((item) => item.category === activeCategory),
    [data.items, activeCategory]
  );

  return (
    <section id="catalog" className="py-[4.75rem]">
      <div className={blockClasses.container}>
        <div className="mb-10">
          <h2
            className={`mb-2 text-[clamp(1.7rem,3vw,2.35rem)] text-[var(--tpl-text)] ${blockClasses.heading}`}
          >
            {data.catalogHeading}
          </h2>
          <p className="max-w-[560px] text-[0.96rem] text-[var(--tpl-muted)]">
            {data.catalogSubheading}
          </p>
        </div>

        <div
          className="mb-8 flex flex-wrap items-center gap-[0.65rem]"
          role="tablist"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={cat === activeCategory}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "cursor-pointer rounded-[var(--tpl-radius)] border px-[1.15rem] py-[0.55rem] text-[0.86rem] font-semibold transition-all",
                cat === activeCategory
                  ? "border-[var(--tpl-accent)] bg-[var(--tpl-accent)] text-[var(--tpl-accent-text)]"
                  : "border-[var(--tpl-border)] bg-[var(--tpl-surface)] text-[var(--tpl-text)]"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-[1.35rem] lg:grid-cols-2">
          {filteredItems.map((item) => (
            <article key={item.id} className={blockClasses.itemCard}>
              <div className="flex items-center justify-between gap-2">
                <span className={blockClasses.itemCategory}>
                  {item.category}
                </span>
                {item.badge && (
                  <span className={blockClasses.itemBadge}>{item.badge}</span>
                )}
              </div>
              <h3 className={blockClasses.itemName}>{item.name}</h3>
              <p className={blockClasses.itemDesc}>{item.description}</p>
              <p className={blockClasses.itemPrice}>{item.price}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

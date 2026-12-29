import type { BlockProps } from "../props";
import { blockClasses } from "../styles";

export default function CatalogList({ data }: BlockProps) {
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

        <div className="border-t border-[var(--tpl-border)]">
          {data.items.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-8 border-b border-[var(--tpl-border)] py-[1.4rem]"
            >
              <div className="max-w-[680px]">
                <div className="mb-[0.3rem] flex flex-wrap items-center gap-[0.65rem]">
                  <h3 className={blockClasses.itemName}>{item.name}</h3>
                  <span className={blockClasses.itemCategory}>
                    {item.category}
                  </span>
                  {item.badge && (
                    <span className={blockClasses.itemBadge}>{item.badge}</span>
                  )}
                </div>
                <p className="text-[0.88rem] text-[var(--tpl-muted)]">
                  {item.description}
                </p>
              </div>
              <span className="whitespace-nowrap text-[1.12rem] font-bold text-[var(--tpl-accent)] [font-family:var(--tpl-heading-font)]">
                {item.price}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

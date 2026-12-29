import type { BlockProps } from "../props";
import { blockClasses } from "../styles";

export default function CatalogGrid({ data }: BlockProps) {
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

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {data.items.map((item) => (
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

// Temporary preview gallery — delete src/app/preview and src/data/mocks once tenant routing is live.
import Link from "next/link";
import { ThemeCardPreview } from "@/features/marketing/components/ThemeCardPreview";
import { getShowcaseItemsByBusinessType } from "@/features/marketing/data/theme-showcase";
import { getBookThemeHref, getThemePreviewPath } from "@/lib/preview";
import { categoryLabels, categoryOrder } from "@/templates";

export default function TemplatePreviewIndexPage() {
  return (
    <main className="min-h-screen bg-[#f4f5f7] px-5 pb-[4.5rem] pt-12 text-[#111319] sm:px-8">
      <div className="mx-auto max-w-[1120px]">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-[0.4rem] text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[#b78d37]">
              Live Theme Gallery
            </p>
            <h1 className="text-[2rem] font-bold tracking-[-0.025em]">
              All 9 Ready-Made Themes
            </h1>
            <p className="mt-[0.3rem] max-w-[540px] text-[0.92rem] text-[#5d6470]">
              Explore every theme by Business Type. Open a full interactive demo
              or book your preferred look directly.
            </p>
          </div>

          <Link
            href="/#themes"
            className="rounded-md border border-[#d7dbe2] bg-white px-[1.15rem] py-[0.6rem] text-[0.85rem] font-semibold transition-colors hover:bg-[#f9fafb]"
          >
            ← Back to landing page
          </Link>
        </div>

        <div className="flex flex-col gap-12">
          {categoryOrder.map((category) => {
            const items = getShowcaseItemsByBusinessType(category);
            return (
              <section key={category}>
                <div className="mb-4 flex items-baseline justify-between gap-4">
                  <h2 className="text-[1.3rem] font-bold tracking-[-0.015em]">
                    {categoryLabels[category]}
                  </h2>
                  <span className="text-[0.78rem] font-medium text-[#5d6470]">
                    {items.length} themes
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {items.map((item) => (
                    <article
                      key={item.key}
                      className="group flex flex-col gap-3 rounded-xl border border-[#e6e8ec] bg-white p-3.5 transition-all hover:-translate-y-0.5 hover:border-[#cfd4dd] hover:shadow-[0_12px_28px_rgba(15,18,24,0.06)]"
                    >
                      <Link
                        href={getThemePreviewPath(
                          item.template.category,
                          item.template.slug
                        )}
                        className="block"
                      >
                        <ThemeCardPreview item={item} />
                      </Link>

                      <div className="flex flex-1 flex-col px-1 pb-1">
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <h3 className="text-[1.06rem] font-bold">
                            {item.template.name}
                          </h3>
                          <span className="inline-flex items-center gap-1" aria-hidden="true">
                            {[
                              item.template.colors.bg,
                              item.template.colors.heroBg,
                              item.template.colors.accent,
                            ].map((color, idx) => (
                              <span
                                key={`${item.key}-${idx}`}
                                className="h-3.5 w-3.5 rounded-full border border-black/10"
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </span>
                        </div>

                        <p className="mb-3 flex-1 text-[0.82rem] leading-[1.5] text-[#5d6470]">
                          {item.summary}
                        </p>

                        <p className="mb-4 text-[0.72rem] font-medium text-[#7a818f]">
                          {item.layoutSummary}
                        </p>

                        <div className="mt-auto grid grid-cols-2 gap-2">
                          <Link
                            href={getThemePreviewPath(
                              item.template.category,
                              item.template.slug
                            )}
                            className="inline-flex h-9 items-center justify-center rounded-md border border-[#d7dbe2] bg-white px-3 text-[0.78rem] font-semibold text-[#111319] transition-colors hover:bg-[#f4f5f7]"
                          >
                            Open demo
                          </Link>
                          <Link
                            href={getBookThemeHref(
                              item.template.category,
                              item.template.slug
                            )}
                            className="inline-flex h-9 items-center justify-center rounded-md bg-[#e5b84b] px-3 text-[0.78rem] font-semibold text-[#0f1218] transition-colors hover:bg-[#d8aa3d]"
                          >
                            Book theme
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}

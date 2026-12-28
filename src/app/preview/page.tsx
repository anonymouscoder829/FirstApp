// TEMPORARY PREVIEW ROUTE — remove when real tenant routing is connected.
import Link from "next/link";
import { templatesByCategory, type BusinessCategory } from "@/templates";

const categoryTitles: Record<BusinessCategory, string> = {
  bakery: "Bakery",
  gym: "Gym",
  salon: "Salon",
};

const categoryOrder: BusinessCategory[] = ["bakery", "gym", "salon"];

export default function TemplatePreviewIndex() {
  return (
    <main className="min-h-screen bg-[#f4f5f7] px-8 pb-[4.5rem] pt-12 text-[#111319]">
      <div className="mx-auto max-w-[1120px]">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-[0.4rem] text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[#b78d37]">
              Temporary Preview Gallery
            </p>
            <h1 className="text-[2rem] font-bold">All 9 Templates</h1>
            <p className="mt-[0.3rem] text-[0.92rem] text-[#5d6470]">
              Select any template below to preview it with temporary demo data.
            </p>
          </div>

          <Link
            href="/"
            className="rounded-md border border-[#d7dbe2] bg-white px-[1.15rem] py-[0.6rem] text-[0.85rem] font-semibold transition-colors hover:bg-[#f9fafb]"
          >
            ← Back to landing page
          </Link>
        </div>

        <div className="flex flex-col gap-11">
          {categoryOrder.map((category) => (
            <section key={category}>
              <h2 className="mb-4 text-[1.25rem] font-bold">
                {categoryTitles[category]}
              </h2>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {templatesByCategory[category].map((tpl) => (
                  <Link
                    key={`${tpl.category}-${tpl.slug}`}
                    href={`/preview/${tpl.category}/${tpl.slug}`}
                    className="flex flex-col gap-[0.85rem] rounded-[10px] border border-[#e6e8ec] bg-white p-[1.35rem] transition hover:-translate-y-0.5 hover:border-[#cfd4dd]"
                  >
                    <div className="flex items-center gap-[0.4rem]">
                      {[tpl.colors.bg, tpl.colors.heroBg, tpl.colors.accent].map(
                        (color, idx) => (
                          <span
                            key={`${tpl.slug}-${idx}`}
                            className="h-6 w-6 rounded-md border border-black/10"
                            style={{ backgroundColor: color }}
                          />
                        )
                      )}
                      <span className="ml-auto text-[0.72rem] font-semibold text-[#5d6470]">
                        {tpl.slug}.ts
                      </span>
                    </div>

                    <div>
                      <h3 className="text-[1.08rem] font-bold">{tpl.name}</h3>
                      <p className="mt-[0.2rem] text-[0.84rem] text-[#5d6470]">
                        {tpl.description}
                      </p>
                    </div>

                    <div className="mt-auto flex flex-wrap gap-[0.45rem]">
                      {[tpl.layout.navbar, tpl.layout.hero, tpl.layout.catalog].map(
                        (tag) => (
                          <span
                            key={tag}
                            className="rounded bg-[#f0f2f5] px-[0.55rem] py-[0.2rem] text-[0.72rem] font-semibold text-[#2c3340]"
                          >
                            {tag}
                          </span>
                        )
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}

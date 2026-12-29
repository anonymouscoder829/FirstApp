import { themePreviewCards } from "../data/landing-content";

export function ThemesSection() {
  return (
    <section id="themes" className="bg-[#f4f5f7] py-14 sm:py-[4.75rem]">
      <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
        <h2 className="mb-[0.45rem] text-[2.05rem] font-bold leading-[1.2] tracking-[-0.025em] text-[#111319]">
          Themes with a live demo
        </h2>
        <p className="mb-9 max-w-[560px] text-[0.9rem] text-[#5d6470]">
          Each demo is a real website with sample data. This is exactly what
          your customers will see.
        </p>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {themePreviewCards.map((card) => (
            <article
              key={card.id}
              className="flex flex-col rounded-xl border border-[#e6e8ec] bg-white p-[0.95rem]"
            >
              <div className="overflow-hidden rounded-lg border border-[#e9ebef]">
                <div className="flex items-center gap-2 bg-[#e7e9ee] px-[0.6rem] py-[0.36rem]">
                  <span
                    className="inline-flex items-center gap-[0.32rem]"
                    aria-hidden="true"
                  >
                    <span className="block h-[5.5px] w-[5.5px] rounded-full bg-[#c7ccd6]" />
                    <span className="block h-[5.5px] w-[5.5px] rounded-full bg-[#c7ccd6]" />
                    <span className="block h-[5.5px] w-[5.5px] rounded-full bg-[#c7ccd6]" />
                  </span>
                  <span className="text-[0.56rem] font-medium text-[#5c6370]">
                    {card.subdomain}
                  </span>
                </div>
                <div
                  className="px-[0.78rem] pb-[0.8rem] pt-[0.72rem]"
                  style={{ backgroundColor: card.colors.canvas }}
                >
                  <div
                    className="mb-2 text-[0.62rem] font-bold"
                    style={{ color: card.colors.brand }}
                  >
                    {card.brand}
                  </div>
                  <div
                    className="mb-[0.55rem] rounded px-3 py-[1.05rem] text-[0.78rem] font-bold tracking-[-0.01em]"
                    style={{
                      backgroundColor: card.colors.bannerBg,
                      color: card.colors.bannerText,
                    }}
                  >
                    {card.bannerText}
                  </div>
                  <div
                    className="grid grid-cols-3 gap-[0.4rem]"
                    aria-hidden="true"
                  >
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="block h-9 rounded-[3px]"
                        style={{ backgroundColor: card.colors.block }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col px-1 pb-[0.35rem] pt-[1.1rem]">
                <h3 className="mb-[0.35rem] text-[1.05rem] font-bold text-[#111319]">
                  {card.title}
                </h3>
                <p className="mb-[1.15rem] flex-1 text-[0.84rem] leading-normal text-[#5d6470]">
                  {card.description}
                </p>
                <a
                  href={card.href}
                  className="inline-flex w-fit items-center justify-center rounded-md bg-[#0f1218] px-[1.15rem] py-[0.6rem] text-[0.82rem] font-semibold text-white transition-colors hover:bg-[#1c212c]"
                >
                  View live demo
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

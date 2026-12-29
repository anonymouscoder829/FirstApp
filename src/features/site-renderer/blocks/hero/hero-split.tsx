import type { BlockProps } from "../props";
import { blockClasses } from "../styles";

export default function HeroSplit({ data }: BlockProps) {
  const firstSlide = data.slides[0];

  return (
    <section className="pb-20 pt-[4.5rem]">
      <div
        className={`${blockClasses.container} grid grid-cols-1 items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]`}
      >
        <div>
          <span className={blockClasses.eyebrow}>{firstSlide.eyebrow}</span>
          <h1
            className={`mb-5 text-[clamp(2.25rem,4.4vw,3.6rem)] text-[var(--tpl-text)] ${blockClasses.heading}`}
          >
            {firstSlide.title}
          </h1>
          <p className="mb-8 max-w-[480px] text-[1.02rem] text-[var(--tpl-muted)]">
            {data.tagline}
          </p>
          <div className="flex flex-wrap items-center gap-[0.9rem]">
            <a href="#catalog" className={blockClasses.btnPrimary}>
              {firstSlide.ctaLabel}
            </a>
            <a href="#contact" className={blockClasses.btnOutline}>
              {data.ctaLabel}
            </a>
          </div>
        </div>

        <div className="relative flex min-h-[360px] flex-col justify-between overflow-hidden rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-hero-bg)] p-10 text-[var(--tpl-hero-text)]">
          <span className="text-[0.72rem] uppercase tracking-[0.08em] opacity-85">
            {data.subdomain}
          </span>
          <h2
            className={`my-6 max-w-[280px] text-[1.9rem] ${blockClasses.heading}`}
          >
            {data.businessName}
          </h2>
          <div className="grid grid-cols-3 gap-4 border-t border-[var(--tpl-hero-border)] pt-5">
            {data.highlights.map((item) => (
              <div key={item.label}>
                <span className="block text-[1.15rem] font-bold">
                  {item.value}
                </span>
                <span className="text-[0.72rem] opacity-80">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

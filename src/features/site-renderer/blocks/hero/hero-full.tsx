import type { BlockProps } from "../props";
import { blockClasses } from "../styles";

export default function HeroFull({ data }: BlockProps) {
  const firstSlide = data.slides[0];

  return (
    <section className="relative border-b border-[var(--tpl-border)] bg-[var(--tpl-hero-bg)] pb-[6.5rem] pt-[6.25rem] text-center text-[var(--tpl-hero-text)]">
      <div className="mx-auto max-w-[760px] px-6">
        <span className={blockClasses.eyebrow}>{firstSlide.eyebrow}</span>
        <h1
          className={`mb-[1.35rem] text-[clamp(2.45rem,5.2vw,4.2rem)] text-[var(--tpl-hero-text)] ${blockClasses.heading}`}
        >
          {firstSlide.title}
        </h1>
        <p className="mx-auto mb-9 max-w-[560px] text-[1.08rem] opacity-85">
          {data.tagline}
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <a href="#catalog" className={blockClasses.btnPrimary}>
            {firstSlide.ctaLabel}
          </a>
          <a
            href="#contact"
            className="inline-flex items-center justify-center whitespace-nowrap rounded-[var(--tpl-radius)] border border-[var(--tpl-hero-border)] bg-transparent px-[1.3rem] py-[0.65rem] text-[0.875rem] font-semibold text-[var(--tpl-hero-text)] transition-colors hover:border-[var(--tpl-accent)]"
          >
            {data.ctaLabel}
          </a>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-4 border-t border-[var(--tpl-hero-border)] pt-8 sm:grid-cols-3 sm:gap-6">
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
    </section>
  );
}

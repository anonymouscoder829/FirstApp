import type { BlockProps } from "../props";
import { blockClasses } from "../styles";

export default function About1({ data }: BlockProps) {
  return (
    <section
      id="about"
      className="border-y border-[var(--tpl-border)] bg-[var(--tpl-surface-alt)] py-[4.75rem]"
    >
      <div
        className={`${blockClasses.container} grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]`}
      >
        <div>
          <span className={blockClasses.eyebrow}>{data.category}</span>
          <h2
            className={`mb-2 text-[clamp(1.7rem,3vw,2.35rem)] text-[var(--tpl-text)] ${blockClasses.heading}`}
          >
            {data.aboutHeading}
          </h2>
          <p className="mt-3 max-w-[580px] text-base text-[var(--tpl-muted)]">
            {data.aboutText}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-[0.85rem]">
          {data.highlights.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] px-[1.35rem] py-[1.15rem]"
            >
              <span className="text-[0.86rem] text-[var(--tpl-muted)]">
                {item.label}
              </span>
              <span className="text-[1.2rem] font-bold text-[var(--tpl-text)] [font-family:var(--tpl-heading-font)]">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

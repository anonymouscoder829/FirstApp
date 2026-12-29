import type { BlockProps } from "../props";
import { blockClasses } from "../styles";

export default function Contact1({ data }: BlockProps) {
  return (
    <section id="contact" className="py-[4.75rem]">
      <div className={blockClasses.container}>
        <div className="mb-10">
          <h2
            className={`mb-2 text-[clamp(1.7rem,3vw,2.35rem)] text-[var(--tpl-text)] ${blockClasses.heading}`}
          >
            Visit or reach out
          </h2>
          <p className="max-w-[560px] text-[0.96rem] text-[var(--tpl-muted)]">
            Direct calls and WhatsApp messages are answered during business
            hours.
          </p>
        </div>

        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] p-[1.35rem]">
            <span className="mb-[0.45rem] block text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[var(--tpl-accent)]">
              Address
            </span>
            <p className="text-[0.94rem] text-[var(--tpl-text)]">
              {data.contact.address}
            </p>
          </div>

          <div className="rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] p-[1.35rem]">
            <span className="mb-[0.45rem] block text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[var(--tpl-accent)]">
              Phone
            </span>
            <p className="text-[0.94rem] text-[var(--tpl-text)]">
              {data.contact.phone}
            </p>
          </div>

          <div className="rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] p-[1.35rem]">
            <span className="mb-[0.45rem] block text-[0.72rem] font-bold uppercase tracking-[0.08em] text-[var(--tpl-accent)]">
              Hours
            </span>
            <p className="text-[0.94rem] text-[var(--tpl-text)]">
              {data.contact.hours}
            </p>
          </div>
        </div>

        <a
          href={data.contact.whatsapp}
          target="_blank"
          rel="noreferrer"
          className={blockClasses.btnPrimary}
        >
          {data.ctaLabel}
        </a>
      </div>
    </section>
  );
}

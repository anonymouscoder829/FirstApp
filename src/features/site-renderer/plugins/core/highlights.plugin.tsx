import { buildWhatsAppHref } from "../../engine/sanitize";
import type { SectionComponentProps, SectionPlugin } from "../../engine/types";

function HighlightsSection({ ctx, config }: SectionComponentProps) {
  const { storefront, brand } = ctx;
  const highlights = storefront.highlights;

  return (
    <section
      id="highlights"
      className="scroll-mt-20 border-b border-[var(--tpl-border)] bg-[var(--tpl-surface-alt)]/55 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[var(--tpl-accent)]">
              Live updates
            </p>
            <h2 className="mt-1.5 text-[clamp(1.6rem,2.8vw,2.2rem)] leading-tight [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)] [letter-spacing:var(--tpl-letter-spacing)] [text-transform:var(--tpl-heading-transform)]">
              {config.label}
            </h2>
          </div>
          {config.description && (
            <p className="max-w-[420px] text-[13.5px] text-[var(--tpl-muted)]">
              {config.description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {highlights.map((item) => {
            const waHref = buildWhatsAppHref(
              brand.whatsappNumber,
              `Hi ${brand.businessName}, I saw "${item.title}" on your website and would like to know more.`
            );
            return (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-4 rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-[16px] font-semibold leading-snug text-[var(--tpl-text)]">
                      {item.title}
                    </h3>
                    {item.priceTag && (
                      <span className="shrink-0 rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)] px-2.5 py-1 text-[12px] font-semibold text-[var(--tpl-accent-text)]">
                        {item.priceTag}
                      </span>
                    )}
                  </div>
                  <p className="mt-2.5 text-[14px] leading-[1.6] text-[var(--tpl-muted)]">
                    {item.body}
                  </p>
                </div>

                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-fit items-center gap-1 text-[13px] font-semibold text-[var(--tpl-accent)] hover:underline"
                  >
                    Ask on WhatsApp →
                  </a>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export const highlightsPlugin: SectionPlugin = {
  key: "highlights",
  scope: "core",
  anchorId: "highlights",
  navLabel: "Specials",
  showInNav: true,
  hasContent: (ctx) => ctx.storefront.highlights.length > 0,
  Component: HighlightsSection,
};

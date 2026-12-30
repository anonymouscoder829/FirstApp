"use client";

import { useState } from "react";
import type { SectionComponentProps, SectionPlugin } from "../../engine/types";

function FaqSection({ ctx, config }: SectionComponentProps) {
  const { faqs } = ctx.storefront;
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <section
      id="faq"
      className="scroll-mt-20 border-b border-[var(--tpl-border)] bg-[var(--tpl-bg)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[820px] px-5 sm:px-6">
        <div className="mb-8 text-center">
          <h2 className="text-[clamp(1.6rem,2.8vw,2.2rem)] leading-tight [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)] [letter-spacing:var(--tpl-letter-spacing)] [text-transform:var(--tpl-heading-transform)]">
            {config.label}
          </h2>
          {config.description && (
            <p className="mt-2 text-[14px] text-[var(--tpl-muted)]">
              {config.description}
            </p>
          )}
        </div>

        <div className="divide-y divide-[var(--tpl-border)] rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)]">
          {faqs.map((faq) => {
            const expanded = openId === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenId(expanded ? null : faq.id)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold text-[var(--tpl-text)] transition-colors hover:bg-[var(--tpl-surface-alt)]/50"
                >
                  <span>{faq.question}</span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-[18px] font-normal leading-none text-[var(--tpl-muted)]"
                  >
                    {expanded ? "−" : "+"}
                  </span>
                </button>
                {expanded && (
                  <p className="px-5 pb-4 text-[14px] leading-[1.65] text-[var(--tpl-muted)]">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export const faqPlugin: SectionPlugin = {
  key: "faq",
  scope: "core",
  anchorId: "faq",
  navLabel: "FAQ",
  showInNav: false,
  hasContent: (ctx) => ctx.storefront.faqs.length > 0,
  Component: FaqSection,
};

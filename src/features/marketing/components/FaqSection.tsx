"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { faqItems } from "../data/landing-content";

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-20 bg-white py-16 sm:py-24">
      <div className="mx-auto grid w-full max-w-[1120px] grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="mb-2 text-[13px] font-medium text-[#6b7280]">FAQ</p>
          <h2 className="mb-3 text-[clamp(1.7rem,3vw,2.15rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-[#111827]">
            Questions we hear
          </h2>
          <p className="mb-5 max-w-[340px] text-[14.5px] leading-[1.6] text-[#525866]">
            Clear answers on setup, mobile sites, domains and direct billing.
          </p>
          <a
            href="#book-a-demo"
            className="text-[13.5px] font-medium text-[#111827] underline underline-offset-4 transition-opacity hover:opacity-70"
          >
            Still unsure? Talk to us
          </a>
        </div>

        <div className="divide-y divide-[#e5e7eb] border-y border-[#e5e7eb]">
          {faqItems.map((item, idx) => {
            const isOpen = openIndex === idx;
            const panelId = `faq-panel-${idx}`;
            const buttonId = `faq-trigger-${idx}`;

            return (
              <div key={item.question}>
                <h3 className="m-0">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full cursor-pointer items-center justify-between gap-6 py-5 text-left text-[15px] font-medium text-[#111827] transition-colors hover:text-[#4b5563]"
                  >
                    <span>{item.question}</span>
                    <span
                      aria-hidden="true"
                      className="shrink-0 font-mono text-[18px] leading-none text-[#6b7280]"
                    >
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={cn(
                    "grid transition-all duration-150 ease-out",
                    isOpen
                      ? "grid-rows-[1fr] pb-5 opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-[600px] text-[14px] leading-[1.65] text-[#525866]">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

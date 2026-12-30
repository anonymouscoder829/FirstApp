import { buildTelHref, buildWhatsAppHref } from "../../engine/sanitize";
import type { SectionRenderContext } from "../../engine/types";

interface FloatingActionsProps {
  ctx: SectionRenderContext;
}

/**
 * Floating desktop WhatsApp button + sticky mobile action bar (Call / WA / Primary CTA),
 * gated by the `whatsapp_button` plan feature flag.
 */
export function FloatingActions({ ctx }: FloatingActionsProps) {
  const { brand, copy, storefront } = ctx;
  const waEnabled = storefront.effectiveFeatures.whatsapp_button !== false;
  const waHref = waEnabled
    ? buildWhatsAppHref(
        brand.whatsappNumber,
        `Hi ${brand.businessName}, I'd like to enquire.`
      )
    : null;
  const telHref = buildTelHref(brand.primaryPhone);

  return (
    <>
      {/* Desktop floating WhatsApp button */}
      {waHref && (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-6 right-6 z-30 hidden h-12 items-center gap-2 rounded-full bg-[#067647] px-5 text-[13.5px] font-semibold text-white shadow-[0_10px_28px_rgba(6,118,71,0.3)] transition-transform hover:-translate-y-0.5 md:inline-flex"
        >
          <span>WhatsApp</span>
        </a>
      )}

      {/* Mobile sticky action bar (Call · WhatsApp · Primary CTA) */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-[var(--tpl-border)] bg-[var(--tpl-surface)]/95 px-3 py-2.5 backdrop-blur-md md:hidden">
        {telHref && (
          <a
            href={telHref}
            className="inline-flex h-10 flex-1 items-center justify-center rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-bg)] text-[13px] font-semibold text-[var(--tpl-text)]"
          >
            Call
          </a>
        )}
        {waHref && (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 flex-1 items-center justify-center rounded-[var(--tpl-radius)] bg-[#067647] text-[13px] font-semibold text-white"
          >
            WhatsApp
          </a>
        )}
        <a
          href="#contact"
          className="inline-flex h-10 flex-[1.2] items-center justify-center rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)] px-3 text-[13px] font-semibold text-[var(--tpl-accent-text)]"
        >
          {copy.primaryCta}
        </a>
      </div>
    </>
  );
}

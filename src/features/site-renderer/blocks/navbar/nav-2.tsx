import type { BlockProps } from "../props";
import { blockClasses } from "../styles";

export default function Nav2({ data }: BlockProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--tpl-border)] bg-[var(--tpl-bg)]">
      <div
        className={`${blockClasses.container} flex flex-col items-center gap-3 pb-[0.95rem] pt-[1.15rem]`}
      >
        <a
          href="#"
          className={`inline-flex items-center gap-2 text-[1.5rem] text-[var(--tpl-text)] ${blockClasses.heading}`}
        >
          {data.businessName}
        </a>

        <nav
          className="flex flex-wrap items-center justify-center gap-8"
          aria-label="Site navigation"
        >
          <div className="hidden items-center gap-7 lg:flex">
            {data.navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[0.9rem] text-[var(--tpl-muted)] transition-colors hover:text-[var(--tpl-text)]"
              >
                {link.label}
              </a>
            ))}
          </div>
          <a
            href="#contact"
            className="border-b-[1.5px] border-[var(--tpl-accent)] pb-px text-[0.85rem] font-semibold text-[var(--tpl-accent)]"
          >
            {data.ctaLabel}
          </a>
        </nav>
      </div>
    </header>
  );
}

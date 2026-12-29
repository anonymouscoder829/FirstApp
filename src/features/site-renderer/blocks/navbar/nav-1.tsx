import type { BlockProps } from "../props";
import { blockClasses } from "../styles";

export default function Nav1({ data }: BlockProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--tpl-border)] bg-[var(--tpl-bg)]">
      <div
        className={`${blockClasses.container} flex h-[74px] items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]`}
      >
        <a
          href="#"
          className={`inline-flex items-center gap-2 text-[1.25rem] text-[var(--tpl-text)] ${blockClasses.heading}`}
        >
          <span
            className="inline-block h-[9px] w-[9px] rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)]"
            aria-hidden="true"
          />
          {data.businessName}
        </a>

        <nav
          className="hidden items-center gap-7 lg:flex"
          aria-label="Site navigation"
        >
          {data.navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[0.9rem] text-[var(--tpl-muted)] transition-colors hover:text-[var(--tpl-text)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex justify-end">
          <a href="#contact" className={blockClasses.btnPrimary}>
            {data.ctaLabel}
          </a>
        </div>
      </div>
    </header>
  );
}

import type { BlockProps } from "../props";
import { blockClasses } from "../styles";

export default function Nav3({ data }: BlockProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--tpl-border)] bg-[var(--tpl-bg)]">
      <div
        className={`${blockClasses.container} flex h-[70px] items-center justify-between gap-6`}
      >
        <a
          href="#"
          className={`inline-flex items-center gap-2 text-[1.25rem] text-[var(--tpl-text)] ${blockClasses.heading}`}
        >
          {data.businessName}
        </a>

        <div className="flex items-center gap-8">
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
          <a href="#contact" className={blockClasses.btnOutline}>
            {data.ctaLabel}
          </a>
        </div>
      </div>
    </header>
  );
}

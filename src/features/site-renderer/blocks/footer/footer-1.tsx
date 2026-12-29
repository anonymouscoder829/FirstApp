import type { BlockProps } from "../props";
import { blockClasses } from "../styles";

export default function Footer1({ template, data }: BlockProps) {
  return (
    <footer className="border-t border-[var(--tpl-border)] bg-[var(--tpl-bg)] py-[1.85rem]">
      <div
        className={`${blockClasses.container} flex flex-wrap items-center justify-between gap-4 text-[0.84rem] text-[var(--tpl-muted)]`}
      >
        <span>© 2026 {data.businessName}</span>
        <span>
          Template: {template.name} ({template.layout.navbar} ·{" "}
          {template.layout.hero} · {template.layout.catalog})
        </span>
      </div>
    </footer>
  );
}

export const blockClasses = {
  container: "mx-auto w-full max-w-[1120px] px-8",
  heading:
    "leading-[1.12] [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)] [letter-spacing:var(--tpl-letter-spacing)] [text-transform:var(--tpl-heading-transform)]",
  btnPrimary:
    "inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-[var(--tpl-radius)] border border-[var(--tpl-accent)] bg-[var(--tpl-accent)] px-[1.45rem] py-[0.72rem] text-[0.875rem] font-semibold text-[var(--tpl-accent-text)] transition hover:-translate-y-px hover:opacity-90",
  btnOutline:
    "inline-flex cursor-pointer items-center justify-center whitespace-nowrap rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-transparent px-[1.3rem] py-[0.65rem] text-[0.875rem] font-semibold text-[var(--tpl-text)] transition-colors hover:border-[var(--tpl-accent)]",
  eyebrow:
    "mb-4 inline-block text-[0.72rem] font-bold uppercase tracking-[0.1em] text-[var(--tpl-accent)]",
  itemCard:
    "flex flex-col gap-[0.65rem] rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] p-[1.55rem] transition hover:-translate-y-0.5 hover:border-[var(--tpl-accent)]",
  itemCategory:
    "text-[0.72rem] font-semibold uppercase tracking-[0.06em] text-[var(--tpl-muted)]",
  itemBadge:
    "rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)] px-[0.55rem] py-[0.18rem] text-[0.68rem] font-bold text-[var(--tpl-accent-text)]",
  itemName:
    "text-[1.12rem] text-[var(--tpl-text)] [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)]",
  itemDesc: "flex-1 text-[0.88rem] text-[var(--tpl-muted)]",
  itemPrice: "mt-[0.35rem] text-[1.05rem] font-bold text-[var(--tpl-accent)]",
} as const;

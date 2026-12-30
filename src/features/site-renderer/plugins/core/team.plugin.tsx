import type { SectionComponentProps, SectionPlugin } from "../../engine/types";

function TeamSection({ ctx, config }: SectionComponentProps) {
  const { team } = ctx.storefront;

  return (
    <section
      id="team"
      className="scroll-mt-20 border-b border-[var(--tpl-border)] bg-[var(--tpl-surface)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
        <div className="mb-8">
          <h2 className="text-[clamp(1.6rem,2.8vw,2.2rem)] leading-tight [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)] [letter-spacing:var(--tpl-letter-spacing)] [text-transform:var(--tpl-heading-transform)]">
            {config.label}
          </h2>
          {config.description && (
            <p className="mt-1.5 max-w-[540px] text-[14px] text-[var(--tpl-muted)]">
              {config.description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((member) => (
            <article
              key={member.id}
              className="flex items-start gap-4 rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-bg)] p-5"
            >
              {member.photoUrl ? (
                <img
                  src={member.photoUrl}
                  alt={member.name}
                  loading="lazy"
                  className="h-16 w-16 shrink-0 rounded-full border border-[var(--tpl-border)] object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--tpl-accent)] text-[18px] font-semibold text-[var(--tpl-accent-text)]"
                >
                  {member.name.charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <h3 className="text-[15.5px] font-semibold text-[var(--tpl-text)]">
                  {member.name}
                </h3>
                {member.role && (
                  <p className="text-[12.5px] font-medium text-[var(--tpl-accent)]">
                    {member.role}
                  </p>
                )}
                {member.bio && (
                  <p className="mt-2 text-[13.5px] leading-[1.55] text-[var(--tpl-muted)]">
                    {member.bio}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export const teamPlugin: SectionPlugin = {
  key: "team",
  scope: "core",
  anchorId: "team",
  navLabel: "Team",
  showInNav: false,
  hasContent: (ctx) => ctx.storefront.team.length > 0,
  Component: TeamSection,
};

import { getSafeHttpUrl, getSafeYouTubeEmbedUrl } from "../../engine/sanitize";
import type { SectionComponentProps, SectionPlugin } from "../../engine/types";

function AboutSection({ ctx, config }: SectionComponentProps) {
  const { aboutBlocks } = ctx.storefront;
  const { brand } = ctx;

  return (
    <section
      id="about"
      className="scroll-mt-20 border-b border-[var(--tpl-border)] bg-[var(--tpl-bg)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.42fr_0.58fr] lg:items-start">
          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[var(--tpl-accent)]">
              {brand.businessName}
            </p>
            <h2 className="mt-2 text-[clamp(1.7rem,3vw,2.4rem)] leading-tight [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)] [letter-spacing:var(--tpl-letter-spacing)] [text-transform:var(--tpl-heading-transform)]">
              {config.label}
            </h2>
            {brand.primaryLogoUrl && (
              <div className="mt-6 inline-flex rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] p-4">
                <img
                  src={brand.primaryLogoUrl}
                  alt={brand.businessName}
                  loading="lazy"
                  className="h-12 w-auto max-w-[180px] object-contain"
                />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-5">
            {aboutBlocks.map((block) => {
              if (block.type === "heading") {
                return (
                  <h3
                    key={block.id}
                    className="text-[20px] font-semibold leading-snug text-[var(--tpl-text)] [font-family:var(--tpl-heading-font)]"
                  >
                    {block.content}
                  </h3>
                );
              }
              if (block.type === "video") {
                const embedUrl = getSafeYouTubeEmbedUrl(block.mediaUrl || block.content);
                if (!embedUrl) return null;
                return (
                  <div
                    key={block.id}
                    className="aspect-video overflow-hidden rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-black"
                  >
                    <iframe
                      src={embedUrl}
                      title={brand.businessName}
                      loading="lazy"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                );
              }
              const imageUrl = getSafeHttpUrl(block.mediaUrl);
              return (
                <div key={block.id} className="flex flex-col gap-3">
                  {imageUrl && (
                    <img
                      src={imageUrl}
                      alt={brand.businessName}
                      loading="lazy"
                      className="aspect-[16/9] w-full rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] object-cover"
                    />
                  )}
                  {block.content && (
                    <p className="text-[15.5px] leading-[1.72] text-[var(--tpl-muted)]">
                      {block.content}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export const aboutPlugin: SectionPlugin = {
  key: "about",
  scope: "core",
  anchorId: "about",
  navLabel: "About",
  showInNav: true,
  hasContent: (ctx) => ctx.storefront.aboutBlocks.length > 0,
  Component: AboutSection,
};

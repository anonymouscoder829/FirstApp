"use client";

import { useState } from "react";
import { getSafeYouTubeEmbedUrl } from "../../engine/sanitize";
import type { SectionComponentProps, SectionPlugin } from "../../engine/types";

function GallerySection({ ctx, config }: SectionComponentProps) {
  const { photos, videos } = ctx.storefront;
  const hasPhotos = photos.length > 0;
  const hasVideos = videos.length > 0;
  const [tab, setTab] = useState<"photos" | "videos">(
    hasPhotos ? "photos" : "videos"
  );

  return (
    <section
      id="gallery"
      className="scroll-mt-20 border-b border-[var(--tpl-border)] bg-[var(--tpl-bg)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[clamp(1.6rem,2.8vw,2.2rem)] leading-tight [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)] [letter-spacing:var(--tpl-letter-spacing)] [text-transform:var(--tpl-heading-transform)]">
              {config.label}
            </h2>
            {config.description && (
              <p className="mt-1.5 text-[14px] text-[var(--tpl-muted)]">
                {config.description}
              </p>
            )}
          </div>

          {hasPhotos && hasVideos && (
            <div className="inline-flex rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] p-1">
              {(["photos", "videos"] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`h-8 cursor-pointer rounded-[var(--tpl-radius)] px-4 text-[12.5px] font-medium capitalize transition-colors ${
                    tab === id
                      ? "bg-[var(--tpl-accent)] text-[var(--tpl-accent-text)]"
                      : "text-[var(--tpl-muted)] hover:text-[var(--tpl-text)]"
                  }`}
                >
                  {id} ({id === "photos" ? photos.length : videos.length})
                </button>
              ))}
            </div>
          )}
        </div>

        {tab === "photos" && hasPhotos && (
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:gap-4">
            {photos.map((photo) => (
              <figure
                key={photo.id}
                className="group overflow-hidden rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)]"
              >
                <div
                  className="relative aspect-[4/3] w-full overflow-hidden"
                  style={{ backgroundColor: photo.tint || "var(--tpl-surface-alt)" }}
                >
                  {photo.imageUrl ? (
                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center p-4 text-center">
                      <span className="text-[12px] font-medium text-[var(--tpl-text)] opacity-75">
                        {photo.title || photo.category}
                      </span>
                    </div>
                  )}
                </div>
                {(photo.title || photo.category) && (
                  <figcaption className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-[12.5px]">
                    <span className="truncate font-medium text-[var(--tpl-text)]">
                      {photo.title}
                    </span>
                    <span className="shrink-0 text-[11px] text-[var(--tpl-muted)]">
                      {photo.category}
                    </span>
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}

        {tab === "videos" && hasVideos && (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {videos.map((video) => {
              const embedUrl = getSafeYouTubeEmbedUrl(video.url);
              if (!embedUrl) return null;
              return (
                <div
                  key={video.id}
                  className="overflow-hidden rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)]"
                >
                  <div className="aspect-video w-full bg-black">
                    <iframe
                      src={embedUrl}
                      title={video.title || "Business video"}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                  {video.title && (
                    <p className="px-4 py-3 text-[13.5px] font-medium text-[var(--tpl-text)]">
                      {video.title}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export const galleryPlugin: SectionPlugin = {
  key: "gallery",
  scope: "core",
  anchorId: "gallery",
  navLabel: "Gallery",
  showInNav: true,
  hasContent: (ctx) =>
    ctx.storefront.photos.length > 0 ||
    ctx.storefront.videos.some((v) => Boolean(getSafeYouTubeEmbedUrl(v.url))),
  Component: GallerySection,
};

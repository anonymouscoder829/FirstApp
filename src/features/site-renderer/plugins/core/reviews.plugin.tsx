import type { SectionComponentProps, SectionPlugin } from "../../engine/types";

function ReviewsSection({ ctx, config }: SectionComponentProps) {
  const { reviews } = ctx.storefront;
  const hasReviews = reviews.length > 0;
  const avg = hasReviews
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <section
      id="reviews"
      className="scroll-mt-20 border-b border-[var(--tpl-border)] bg-[var(--tpl-surface)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[clamp(1.6rem,2.8vw,2.2rem)] leading-tight [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)] [letter-spacing:var(--tpl-letter-spacing)] [text-transform:var(--tpl-heading-transform)]">
              {config.label}
            </h2>
            <p className="mt-1.5 text-[14px] text-[var(--tpl-muted)]">
              {hasReviews ? (
                <>
                  Rated{" "}
                  <strong className="text-[var(--tpl-text)]">{avg} / 5</strong>{" "}
                  across {reviews.length} customer{" "}
                  {reviews.length === 1 ? "review" : "reviews"}
                </>
              ) : (
                <>
                  <strong className="text-[var(--tpl-text)]">0 reviews</strong>{" "}
                  so far
                </>
              )}
            </p>
          </div>
        </div>

        {hasReviews ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="flex flex-col justify-between gap-4 rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-bg)] p-5"
              >
                <div>
                  <div
                    className="mb-2.5 flex items-center gap-0.5 text-[14px] text-[#d97706]"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i} aria-hidden="true">
                        {i < review.rating ? "★" : "☆"}
                      </span>
                    ))}
                  </div>
                  <p className="text-[14px] leading-[1.6] text-[var(--tpl-text)]">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-[var(--tpl-border)] pt-3 text-[12.5px]">
                  <span className="font-semibold text-[var(--tpl-text)]">
                    {review.author}
                  </span>
                  <span className="text-[var(--tpl-muted)]">
                    {review.dateLabel}
                  </span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-[var(--tpl-radius)] border border-dashed border-[var(--tpl-border)] bg-[var(--tpl-bg)] px-6 py-12 text-center">
            <div
              className="mb-3 flex items-center gap-1 text-[18px] text-[var(--tpl-border)]"
              aria-hidden="true"
            >
              <span>☆</span>
              <span>☆</span>
              <span>☆</span>
              <span>☆</span>
              <span>☆</span>
            </div>
            <p className="text-[15px] font-semibold text-[var(--tpl-text)]">
              0 customer reviews yet
            </p>
            <p className="mt-1 max-w-[420px] text-[13.5px] leading-[1.55] text-[var(--tpl-muted)]">
              Verified feedback from {ctx.brand.businessName}&apos;s customers
              will appear here once reviews are added or synced.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export const reviewsPlugin: SectionPlugin = {
  key: "reviews",
  scope: "core",
  requiredFeatureKey: "google_reviews",
  anchorId: "reviews",
  navLabel: "Reviews",
  showInNav: false,
  // Always display Reviews section (with honest "0 reviews" state) whenever
  // Layer A (BT) + Layer B (plan feature) + tenant toggle allow it.
  showWhenEmpty: true,
  hasContent: (ctx) => ctx.storefront.reviews.length > 0,
  Component: ReviewsSection,
};

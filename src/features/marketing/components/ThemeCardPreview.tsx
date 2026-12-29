import type { ThemeShowcaseItem } from "@/types/marketing";

interface ThemeCardPreviewProps {
  item: ThemeShowcaseItem;
}

/**
 * Lightweight miniature preview built from real theme design tokens
 * (zero iframes on the landing page for fast initial load).
 */
export function ThemeCardPreview({ item }: ThemeCardPreviewProps) {
  const { template, sampleSubdomain, sampleBrand, sampleHeroTitle, sampleItems } =
    item;
  const { colors, typography, layout, radius } = template;

  const isSplitHero = layout.hero === "split";
  const isSliderHero = layout.hero === "slider";
  const isCenteredNav = layout.navbar === "nav_2";

  return (
    <div
      className="relative overflow-hidden rounded-lg border border-[#e6e8ec] shadow-[0_2px_10px_rgba(15,18,24,0.04)]"
      aria-hidden="true"
    >
      {/* Mini browser bar */}
      <div className="flex items-center gap-2 border-b border-[#e5e7ec] bg-[#eef0f3] px-2.5 py-[0.38rem]">
        <span className="inline-flex items-center gap-[0.28rem]">
          <span className="block h-[5.5px] w-[5.5px] rounded-full bg-[#c7ccd6]" />
          <span className="block h-[5.5px] w-[5.5px] rounded-full bg-[#c7ccd6]" />
          <span className="block h-[5.5px] w-[5.5px] rounded-full bg-[#c7ccd6]" />
        </span>
        <span className="truncate rounded-full bg-white px-2 py-[0.08rem] text-[0.55rem] font-medium text-[#5c6370]">
          {sampleSubdomain}
        </span>
      </div>

      {/* Scaled site canvas */}
      <div
        className="flex h-[176px] flex-col px-3.5 pb-3 pt-2.5"
        style={{
          backgroundColor: colors.bg,
          color: colors.text,
          fontFamily: typography.bodyFont,
        }}
      >
        {/* Mini navbar */}
        <div
          className={`mb-2.5 flex items-center gap-2 border-b pb-1.5 ${
            isCenteredNav ? "flex-col justify-center gap-0.5" : "justify-between"
          }`}
          style={{ borderColor: colors.border }}
        >
          <span
            className="text-[0.64rem] leading-none"
            style={{
              fontFamily: typography.headingFont,
              fontWeight: typography.headingWeight,
              textTransform: typography.headingTransform ?? "none",
              letterSpacing: typography.letterSpacing,
              color: colors.text,
            }}
          >
            {sampleBrand}
          </span>
          <span
            className="inline-flex items-center gap-1.5 text-[0.5rem]"
            style={{ color: colors.muted }}
          >
            <span>Menu</span>
            <span>About</span>
            <span
              className="px-1.5 py-[0.12rem] font-semibold"
              style={{
                backgroundColor: colors.accent,
                color: colors.accentText,
                borderRadius: radius,
              }}
            >
              Book
            </span>
          </span>
        </div>

        {/* Mini hero matching layout.hero variant */}
        {isSplitHero ? (
          <div className="mb-2.5 grid flex-1 grid-cols-[1.15fr_0.85fr] items-stretch gap-2">
            <div className="flex flex-col justify-center">
              <div
                className="mb-1 text-[0.76rem] leading-[1.12]"
                style={{
                  fontFamily: typography.headingFont,
                  fontWeight: typography.headingWeight,
                  textTransform: typography.headingTransform ?? "none",
                  letterSpacing: typography.letterSpacing,
                }}
              >
                {sampleHeroTitle}
              </div>
              <span
                className="mb-2 block h-[3px] w-14 rounded-full opacity-55"
                style={{ backgroundColor: colors.muted }}
              />
              <span
                className="inline-block w-fit px-2 py-[0.2rem] text-[0.48rem] font-semibold"
                style={{
                  backgroundColor: colors.accent,
                  color: colors.accentText,
                  borderRadius: radius,
                }}
              >
                Explore
              </span>
            </div>
            <div
              className="flex flex-col justify-between p-2"
              style={{
                backgroundColor: colors.heroBg,
                color: colors.heroText,
                borderRadius: radius,
              }}
            >
              <span className="h-[3px] w-8 rounded-full bg-current opacity-45" />
              <span className="text-[0.56rem] font-semibold opacity-95">
                {sampleBrand}
              </span>
            </div>
          </div>
        ) : (
          <div
            className={`relative mb-2.5 flex flex-1 flex-col justify-center px-3 py-2.5 ${
              isSliderHero ? "items-start text-left" : "items-center text-center"
            }`}
            style={{
              backgroundColor: colors.heroBg,
              color: colors.heroText,
              borderRadius: radius,
            }}
          >
            <div
              className="mb-1.5 text-[0.82rem] leading-[1.1]"
              style={{
                fontFamily: typography.headingFont,
                fontWeight: typography.headingWeight,
                textTransform: typography.headingTransform ?? "none",
                letterSpacing: typography.letterSpacing,
              }}
            >
              {sampleHeroTitle}
            </div>
            <span
              className="inline-block px-2.5 py-[0.2rem] text-[0.5rem] font-semibold"
              style={{
                backgroundColor: colors.accent,
                color: colors.accentText,
                borderRadius: radius,
              }}
            >
              View demo
            </span>
            {isSliderHero && (
              <span className="mt-2 flex items-center gap-1">
                <span
                  className="h-1 w-3.5 rounded-full"
                  style={{ backgroundColor: colors.accent }}
                />
                <span className="h-1 w-1 rounded-full bg-white/45" />
                <span className="h-1 w-1 rounded-full bg-white/45" />
              </span>
            )}
          </div>
        )}

        {/* Mini catalog matching layout.catalog variant */}
        {layout.catalog === "list" ? (
          <div className="flex flex-col gap-1">
            {sampleItems.slice(0, 2).map((label) => (
              <div
                key={label}
                className="flex items-center justify-between border-b pb-1 text-[0.52rem] font-medium"
                style={{ borderColor: colors.border, color: colors.text }}
              >
                <span>{label}</span>
                <span
                  className="h-[3.5px] w-7 rounded-full"
                  style={{ backgroundColor: colors.accent }}
                />
              </div>
            ))}
          </div>
        ) : (
          <div
            className={`grid gap-1.5 ${
              layout.catalog === "tabs" ? "grid-cols-2" : "grid-cols-3"
            }`}
          >
            {(layout.catalog === "tabs" ? sampleItems.slice(0, 2) : sampleItems).map(
              (label) => (
                <div
                  key={label}
                  className="flex h-[34px] items-center justify-center border px-1 text-center text-[0.5rem] font-semibold leading-tight"
                  style={{
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.border,
                    color: colors.text,
                    borderRadius: radius,
                  }}
                >
                  {label}
                </div>
              )
            )}
          </div>
        )}
      </div>

      {/* Hover cue */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0f1218]/0 transition-colors duration-200 group-hover:bg-[#0f1218]/35">
        <span className="inline-flex translate-y-1.5 items-center gap-1.5 rounded-full bg-[#0f1218]/90 px-3.5 py-1.5 text-[0.74rem] font-semibold text-white opacity-0 shadow-lg transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          Live preview
        </span>
      </div>
    </div>
  );
}

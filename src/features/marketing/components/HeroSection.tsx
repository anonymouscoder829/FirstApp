import { HeroPreviewMockup } from "./HeroPreviewMockup";

export function HeroSection() {
  return (
    <section className="bg-white pb-16 pt-12 sm:pb-24 sm:pt-16">
      <div className="mx-auto grid w-full max-w-[1120px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div>
          <p className="mb-4 text-[13px] font-medium text-[#6b7280]">
            For bakeries, gyms &amp; salons
          </p>

          <h1 className="mb-5 text-[clamp(2.2rem,4.4vw,3.4rem)] font-semibold leading-[1.07] tracking-[-0.035em] text-[#111827]">
            A website built to bring local customers straight to you.
          </h1>

          <p className="mb-7 max-w-[490px] text-[16px] leading-[1.6] text-[#525866]">
            Get a ready-made website on{" "}
            <span className="font-mono text-[14.5px] text-[#111827]">
              yourname.elite.com
            </span>
            . Our team handles setup — you update menus, offers, photos and
            enquiries from one simple admin panel.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#themes"
              className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-md bg-[#111827] px-5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#1f2937]"
            >
              Explore live demos
            </a>
            <a
              href="#book-a-demo"
              className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-md border border-[#d1d5db] bg-white px-5 text-[13.5px] font-medium text-[#111827] transition-colors hover:bg-[#f9fafb]"
            >
              Book a demo
            </a>
          </div>

          <p className="mt-7 text-[13px] text-[#6b7280]">
            No code required · Setup handled for you · Manage from your phone
          </p>
        </div>

        <HeroPreviewMockup />
      </div>
    </section>
  );
}

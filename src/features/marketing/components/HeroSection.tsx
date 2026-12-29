import { HeroPreviewMockup } from "./HeroPreviewMockup";

export function HeroSection() {
  return (
    <section className="bg-[#0f1218] pb-15 pt-10 text-white sm:pb-[5.25rem] sm:pt-15">
      <div className="mx-auto grid w-full max-w-[1120px] grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
        <div>
          <p className="mb-4 text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-[#d4aa48]">
            Websites for local businesses
          </p>
          <h1 className="mb-[1.15rem] text-[clamp(2.15rem,3.9vw,3.05rem)] font-bold leading-[1.1] tracking-[-0.028em] text-white">
            Your business, live
            <br />
            at
            <span className="block text-[#e5b84b]">yourname.elite.com</span>
          </h1>
          <p className="mb-7 max-w-[455px] text-[0.94rem] leading-[1.58] text-[#a9b0bc]">
            Pick a ready-made theme for your bakery, gym or salon. We set it up,
            you manage it from your own admin panel, and customers reach you by
            call, WhatsApp or enquiry.
          </p>
          <div className="flex flex-wrap items-center gap-[0.8rem]">
            <a
              href="#themes"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md bg-[#e5b84b] px-5 py-[0.62rem] text-[0.85rem] font-semibold text-[#0f1218] transition-colors hover:bg-[#d8aa3d]"
            >
              See live demos
            </a>
            <a
              href="#plans"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md border border-[#303644] bg-transparent px-5 py-[0.62rem] text-[0.85rem] font-semibold text-[#f3f4f6] transition-colors hover:border-[#4a5265] hover:bg-white/[0.04]"
            >
              View plans
            </a>
          </div>
        </div>

        <HeroPreviewMockup />
      </div>
    </section>
  );
}

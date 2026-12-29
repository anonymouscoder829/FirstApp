import { howItWorksSteps } from "../data/landing-content";

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 bg-white py-16 sm:py-24"
    >
      <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
        <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-[13px] font-medium text-[#6b7280]">
              How it works
            </p>
            <h2 className="text-[clamp(1.7rem,3vw,2.15rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-[#111827]">
              Live in three straightforward steps
            </h2>
          </div>

          <a
            href="#book-a-demo"
            className="inline-flex w-fit items-center gap-1.5 text-[13.5px] font-medium text-[#111827] underline underline-offset-4 transition-opacity hover:opacity-70"
          >
            Request a callback
          </a>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
          {howItWorksSteps.map((step) => (
            <div
              key={step.number}
              className="border-t border-[#e5e7eb] pt-5"
            >
              <div className="mb-4 flex items-center justify-between text-[12.5px]">
                <span className="font-mono font-medium text-[#111827]">
                  {step.number}
                </span>
                <span className="text-[#6b7280]">{step.meta}</span>
              </div>
              <h3 className="mb-2 text-[16px] font-semibold tracking-[-0.015em] text-[#111827]">
                {step.title}
              </h3>
              <p className="text-[14.5px] leading-[1.6] text-[#525866]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

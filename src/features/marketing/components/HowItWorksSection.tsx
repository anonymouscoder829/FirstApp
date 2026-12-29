import { howItWorksSteps } from "../data/landing-content";

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-white py-14 sm:py-[4.75rem]">
      <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
        <h2 className="mb-[0.45rem] text-[2.05rem] font-bold leading-[1.2] tracking-[-0.025em] text-[#111319]">
          How it works
        </h2>
        <p className="mb-9 max-w-[560px] text-[0.9rem] text-[#5d6470]">
          From first call to a live website, without you touching any code.
        </p>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {howItWorksSteps.map((step) => (
            <article
              key={step.number}
              className="rounded-[10px] border border-[#e6e8ec] bg-white px-[1.55rem] pb-[1.85rem] pt-[1.7rem]"
            >
              <div className="mb-[0.85rem] text-[1.65rem] font-normal leading-none text-[#b78d37]">
                {step.number}
              </div>
              <h3 className="mb-2 text-[0.98rem] font-bold text-[#111319]">
                {step.title}
              </h3>
              <p className="text-[0.84rem] leading-[1.55] text-[#5d6470]">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

import { marketingFeatures } from "../data/landing-content";

export function FeaturesSection() {
  return (
    <section className="bg-white py-14 sm:py-[4.75rem]">
      <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
        <h2 className="mb-8 text-[2.05rem] font-bold leading-[1.2] tracking-[-0.025em] text-[#111319]">
          Everything a local business needs
        </h2>

        <div className="grid grid-cols-1 gap-[1.35rem] lg:grid-cols-3">
          {marketingFeatures.map((feature) => (
            <article
              key={feature.title}
              className="rounded-[10px] border border-[#e6e8ec] bg-white px-[1.4rem] pb-[1.55rem] pt-[1.45rem]"
            >
              <h3 className="mb-[0.42rem] text-[0.96rem] font-bold text-[#111319]">
                {feature.title}
              </h3>
              <p className="text-[0.84rem] leading-[1.52] text-[#5d6470]">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

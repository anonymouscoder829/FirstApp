import { cn } from "@/lib/cn";
import { pricingPlans } from "../data/landing-content";

export function PricingSection() {
  return (
    <section id="plans" className="bg-[#f4f5f7] py-14 sm:py-[4.75rem]">
      <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
        <h2 className="mb-[0.45rem] text-[2.05rem] font-bold leading-[1.2] tracking-[-0.025em] text-[#111319]">
          Simple plans
        </h2>
        <p className="mb-9 max-w-[560px] text-[0.9rem] text-[#5d6470]">
          Pay monthly or yearly. Prices are placeholders for now.
        </p>

        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
          {pricingPlans.map((plan) => (
            <article
              key={plan.name}
              className={cn(
                "rounded-xl border px-7 pb-[2.15rem] pt-[1.85rem]",
                plan.featured
                  ? "border-[#0f1218] bg-[#0f1218] text-white"
                  : "border-[#e6e8ec] bg-white text-[#111319]"
              )}
            >
              {plan.badge && (
                <p className="mb-[0.4rem] text-[0.64rem] font-bold uppercase tracking-[0.06em] text-[#e5b84b]">
                  {plan.badge}
                </p>
              )}
              <h3
                className={cn(
                  "mb-[0.85rem] text-[1.05rem] font-bold",
                  plan.featured ? "text-white" : "text-[#111319]"
                )}
              >
                {plan.name}
              </h3>
              <div className="flex flex-wrap items-baseline gap-[0.35rem]">
                <span
                  className={cn(
                    "text-[1.65rem] font-normal leading-[1.15] tracking-[-0.02em]",
                    plan.featured ? "text-white" : "text-[#111319]"
                  )}
                >
                  {plan.price}
                </span>
                <span
                  className={cn(
                    "text-[0.78rem]",
                    plan.featured ? "text-[#9ea5b3]" : "text-[#5d6470]"
                  )}
                >
                  {plan.period}
                </span>
              </div>
              <p
                className={cn(
                  "mb-[1.35rem] mt-1 text-[0.72rem]",
                  plan.featured ? "text-[#9ea5b3]" : "text-[#5d6470]"
                )}
              >
                {plan.yearlyNote}
              </p>
              <ul className="flex flex-col gap-[0.55rem]">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className={cn(
                      "relative pl-[0.9rem] text-[0.82rem] leading-[1.45] before:absolute before:left-0 before:top-[0.52em] before:h-1 before:w-1 before:rounded-full before:content-['']",
                      plan.featured
                        ? "text-[#d6dbe4] before:bg-[#d6dbe4]"
                        : "text-[#3f4654] before:bg-[#3f4654]"
                    )}
                  >
                    {feature}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

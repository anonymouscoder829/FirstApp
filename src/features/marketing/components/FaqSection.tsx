import { faqItems } from "../data/landing-content";

export function FaqSection() {
  return (
    <section id="faq" className="bg-white pb-[4.5rem] pt-20">
      <div className="mx-auto w-full max-w-[780px] px-5 sm:px-8">
        <h2 className="mb-[1.65rem] text-[2.05rem] font-bold leading-[1.2] tracking-[-0.025em] text-[#111319]">
          Questions we hear
        </h2>

        <div className="border-t border-[#eceef2]">
          {faqItems.map((item) => (
            <div
              key={item.question}
              className="border-b border-[#eceef2] py-[1.2rem]"
            >
              <h3 className="mb-[0.35rem] text-[0.95rem] font-bold text-[#111319]">
                {item.question}
              </h3>
              <p className="text-[0.84rem] leading-normal text-[#5d6470]">
                {item.answer}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

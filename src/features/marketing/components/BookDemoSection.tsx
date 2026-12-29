import { BookDemoForm } from "./BookDemoForm";

const NEXT_STEPS = [
  "We call back within one business day at a time that suits you.",
  "We walk through a live theme on desktop and mobile together.",
  "No upfront online payment required to preview your site.",
];

export function BookDemoSection() {
  return (
    <section
      id="book-a-demo"
      className="scroll-mt-20 border-t border-[#eceef2] bg-[#fafafa] py-16 sm:py-24"
    >
      <div className="mx-auto grid w-full max-w-[1120px] grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="flex flex-col justify-center">
          <p className="mb-2 text-[13px] font-medium text-[#6b7280]">
            Book a demo
          </p>
          <h2 className="mb-3 text-[clamp(1.75rem,3vw,2.25rem)] font-semibold leading-[1.14] tracking-[-0.03em] text-[#111827]">
            Ready to put your business online?
          </h2>
          <p className="mb-7 max-w-[420px] text-[15px] leading-[1.6] text-[#525866]">
            Leave your details and we&apos;ll reach out to show how your
            business looks on a live theme.
          </p>

          <ul className="flex flex-col gap-3 border-t border-[#e5e7eb] pt-6 text-[13.5px] text-[#374151]">
            {NEXT_STEPS.map((step, idx) => (
              <li key={step} className="flex items-start gap-3">
                <span className="font-mono text-[12px] font-medium text-[#6b7280] pt-[2px]">
                  0{idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-[#e5e7eb] bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] sm:p-8">
          <BookDemoForm />
        </div>
      </div>
    </section>
  );
}

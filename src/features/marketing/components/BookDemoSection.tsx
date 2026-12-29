import { BookDemoForm } from "./BookDemoForm";

export function BookDemoSection() {
  return (
    <section id="book-a-demo" className="bg-white px-6 pb-[5.5rem] pt-4">
      <div className="mx-auto w-full max-w-[620px] rounded-[14px] bg-[#0f1218] px-[1.4rem] py-8 text-white sm:px-[2.35rem] sm:pb-10 sm:pt-[2.6rem]">
        <h2 className="mb-2 text-[2rem] font-bold leading-[1.15] tracking-[-0.025em]">
          Book a demo
        </h2>
        <p className="mb-[1.65rem] text-[0.86rem] text-[#a9b0bc]">
          Tell us about your business and we will call you back.
        </p>
        <BookDemoForm />
      </div>
    </section>
  );
}

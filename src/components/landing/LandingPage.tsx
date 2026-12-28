import BookDemoForm from "./BookDemoForm";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-[#111319]">
      {/* Header */}
      <header className="bg-[#0f1218] py-[1.15rem] text-white">
        <div className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-6 px-5 sm:px-8">
          <a
            href="#"
            className="inline-flex items-center gap-2 text-[1.05rem] font-bold tracking-[-0.015em] text-white"
          >
            <span
              className="inline-block h-[11px] w-[11px] shrink-0 rotate-45 rounded-[1.5px] bg-[#e5b84b]"
              aria-hidden="true"
            />
            <span>Elite</span>
          </a>

          <nav
            className="hidden items-center gap-[1.65rem] sm:flex"
            aria-label="Main navigation"
          >
            <a
              href="#themes"
              className="text-[0.85rem] text-[#d4d8e0] transition-colors hover:text-white"
            >
              Themes
            </a>
            <a
              href="#how-it-works"
              className="text-[0.85rem] text-[#d4d8e0] transition-colors hover:text-white"
            >
              How it works
            </a>
            <a
              href="#plans"
              className="text-[0.85rem] text-[#d4d8e0] transition-colors hover:text-white"
            >
              Plans
            </a>
            <a
              href="#faq"
              className="text-[0.85rem] text-[#d4d8e0] transition-colors hover:text-white"
            >
              FAQ
            </a>
          </nav>

          <a
            href="#book-a-demo"
            className="inline-flex items-center justify-center whitespace-nowrap rounded-md bg-[#e5b84b] px-5 py-[0.62rem] text-[0.85rem] font-semibold text-[#0f1218] transition-colors hover:bg-[#d8aa3d]"
          >
            Book a demo
          </a>
        </div>
      </header>

      <main>
        {/* Hero */}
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
                Pick a ready-made theme for your bakery, gym or salon. We set it
                up, you manage it from your own admin panel, and customers reach
                you by call, WhatsApp or enquiry.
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

            <div
              className="overflow-hidden rounded-[10px] bg-[#fdf5ec] shadow-[0_24px_60px_rgba(0,0,0,0.35)]"
              aria-label="HK Bakery live preview"
            >
              <div className="flex items-center gap-[0.65rem] bg-[#e6e8ec] px-3 py-2">
                <span
                  className="inline-flex items-center gap-[0.32rem]"
                  aria-hidden="true"
                >
                  <span className="block h-[7px] w-[7px] rounded-full bg-[#cdd2db]" />
                  <span className="block h-[7px] w-[7px] rounded-full bg-[#cdd2db]" />
                  <span className="block h-[7px] w-[7px] rounded-full bg-[#cdd2db]" />
                </span>
                <span className="rounded-full bg-white px-[0.62rem] py-[0.14rem] text-[0.62rem] font-medium leading-[1.3] text-[#5b6270]">
                  hk.elite.com
                </span>
              </div>
              <div className="bg-[#fdf5ec] px-5 pb-[1.3rem] pt-[1.15rem]">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-[0.72rem] font-bold text-[#9e3a11]">
                    HK Bakery
                  </span>
                  <span className="text-[0.64rem] font-medium text-[#9e3a11]">
                    Menu · Cakes · Contact
                  </span>
                </div>
                <div className="mb-3 rounded-md bg-[#bf3f11] px-[1.2rem] py-7 text-white">
                  <h3 className="mb-1 text-[1.15rem] font-bold tracking-[-0.015em]">
                    Today&apos;s specials
                  </h3>
                  <p className="text-[0.68rem] text-white/90">
                    Fresh from the oven. Order on WhatsApp.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-[0.6rem]">
                  <div className="rounded bg-[#fde3c6] px-[0.65rem] py-[0.85rem] text-[0.64rem] font-medium text-[#8b3b16]">
                    Plum cake
                  </div>
                  <div className="rounded bg-[#fde3c6] px-[0.65rem] py-[0.85rem] text-[0.64rem] font-medium text-[#8b3b16]">
                    Butter buns
                  </div>
                  <div className="rounded bg-[#fde3c6] px-[0.65rem] py-[0.85rem] text-[0.64rem] font-medium text-[#8b3b16]">
                    Custom cakes
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Sub-hero strip */}
        <div className="border-b border-[#eceef2] bg-[#f4f5f7] px-6 py-[1.2rem] text-center">
          <p className="text-[0.86rem] text-[#4f5664]">
            Built for bakeries, gyms and salons. More business types are on the
            way.
          </p>
        </div>

        {/* How it works */}
        <section id="how-it-works" className="bg-white py-14 sm:py-[4.75rem]">
          <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
            <h2 className="mb-[0.45rem] text-[2.05rem] font-bold leading-[1.2] tracking-[-0.025em] text-[#111319]">
              How it works
            </h2>
            <p className="mb-9 max-w-[560px] text-[0.9rem] text-[#5d6470]">
              From first call to a live website, without you touching any code.
            </p>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <article className="rounded-[10px] border border-[#e6e8ec] bg-white px-[1.55rem] pb-[1.85rem] pt-[1.7rem]">
                <div className="mb-[0.85rem] text-[1.65rem] font-normal leading-none text-[#b78d37]">
                  1
                </div>
                <h3 className="mb-2 text-[0.98rem] font-bold text-[#111319]">
                  Tell us about your business
                </h3>
                <p className="text-[0.84rem] leading-[1.55] text-[#5d6470]">
                  Share your business name, the web address you want, your email
                  and phone.
                </p>
              </article>

              <article className="rounded-[10px] border border-[#e6e8ec] bg-white px-[1.55rem] pb-[1.85rem] pt-[1.7rem]">
                <div className="mb-[0.85rem] text-[1.65rem] font-normal leading-none text-[#b78d37]">
                  2
                </div>
                <h3 className="mb-2 text-[0.98rem] font-bold text-[#111319]">
                  We set up your site
                </h3>
                <p className="text-[0.84rem] leading-[1.55] text-[#5d6470]">
                  We pick your theme, create your address and give you your
                  admin login.
                </p>
              </article>

              <article className="rounded-[10px] border border-[#e6e8ec] bg-white px-[1.55rem] pb-[1.85rem] pt-[1.7rem]">
                <div className="mb-[0.85rem] text-[1.65rem] font-normal leading-none text-[#b78d37]">
                  3
                </div>
                <h3 className="mb-2 text-[0.98rem] font-bold text-[#111319]">
                  Manage it yourself
                </h3>
                <p className="text-[0.84rem] leading-[1.55] text-[#5d6470]">
                  Update your menu, plans, photos and offers from your own admin
                  panel.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Themes with a live demo */}
        <section id="themes" className="bg-[#f4f5f7] py-14 sm:py-[4.75rem]">
          <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
            <h2 className="mb-[0.45rem] text-[2.05rem] font-bold leading-[1.2] tracking-[-0.025em] text-[#111319]">
              Themes with a live demo
            </h2>
            <p className="mb-9 max-w-[560px] text-[0.9rem] text-[#5d6470]">
              Each demo is a real website with sample data. This is exactly what
              your customers will see.
            </p>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Bakery */}
              <article className="flex flex-col rounded-xl border border-[#e6e8ec] bg-white p-[0.95rem]">
                <div className="overflow-hidden rounded-lg border border-[#e9ebef]">
                  <div className="flex items-center gap-2 bg-[#e7e9ee] px-[0.6rem] py-[0.36rem]">
                    <span
                      className="inline-flex items-center gap-[0.32rem]"
                      aria-hidden="true"
                    >
                      <span className="block h-[5.5px] w-[5.5px] rounded-full bg-[#c7ccd6]" />
                      <span className="block h-[5.5px] w-[5.5px] rounded-full bg-[#c7ccd6]" />
                      <span className="block h-[5.5px] w-[5.5px] rounded-full bg-[#c7ccd6]" />
                    </span>
                    <span className="text-[0.56rem] font-medium text-[#5c6370]">
                      hk.elite.com
                    </span>
                  </div>
                  <div className="bg-[#fdf5ec] px-[0.78rem] pb-[0.8rem] pt-[0.72rem]">
                    <div className="mb-2 text-[0.62rem] font-bold text-[#a13d12]">
                      HK Bakery
                    </div>
                    <div className="mb-[0.55rem] rounded bg-[#bf3f11] px-3 py-[1.05rem] text-[0.78rem] font-bold tracking-[-0.01em] text-white">
                      Today&apos;s specials
                    </div>
                    <div className="grid grid-cols-3 gap-[0.4rem]" aria-hidden="true">
                      <span className="block h-9 rounded-[3px] bg-[#fcd8b4]" />
                      <span className="block h-9 rounded-[3px] bg-[#fcd8b4]" />
                      <span className="block h-9 rounded-[3px] bg-[#fcd8b4]" />
                    </div>
                  </div>
                </div>
                <div className="flex flex-1 flex-col px-1 pb-[0.35rem] pt-[1.1rem]">
                  <h3 className="mb-[0.35rem] text-[1.05rem] font-bold text-[#111319]">
                    Bakery
                  </h3>
                  <p className="mb-[1.15rem] flex-1 text-[0.84rem] leading-normal text-[#5d6470]">
                    Today&apos;s specials, menu, custom cake requests and
                    delivery areas.
                  </p>
                  <a
                    href="#book-a-demo"
                    className="inline-flex w-fit items-center justify-center rounded-md bg-[#0f1218] px-[1.15rem] py-[0.6rem] text-[0.82rem] font-semibold text-white transition-colors hover:bg-[#1c212c]"
                  >
                    View live demo
                  </a>
                </div>
              </article>

              {/* Gym */}
              <article className="flex flex-col rounded-xl border border-[#e6e8ec] bg-white p-[0.95rem]">
                <div className="overflow-hidden rounded-lg border border-[#e9ebef]">
                  <div className="flex items-center gap-2 bg-[#e7e9ee] px-[0.6rem] py-[0.36rem]">
                    <span
                      className="inline-flex items-center gap-[0.32rem]"
                      aria-hidden="true"
                    >
                      <span className="block h-[5.5px] w-[5.5px] rounded-full bg-[#c7ccd6]" />
                      <span className="block h-[5.5px] w-[5.5px] rounded-full bg-[#c7ccd6]" />
                      <span className="block h-[5.5px] w-[5.5px] rounded-full bg-[#c7ccd6]" />
                    </span>
                    <span className="text-[0.56rem] font-medium text-[#5c6370]">
                      ironfit.elite.com
                    </span>
                  </div>
                  <div className="bg-[#141920] px-[0.78rem] pb-[0.8rem] pt-[0.72rem]">
                    <div className="mb-2 text-[0.62rem] font-bold text-[#c8f526]">
                      IronFit Gym
                    </div>
                    <div className="mb-[0.55rem] rounded bg-[#c8f526] px-3 py-[1.05rem] text-[0.78rem] font-bold tracking-[-0.01em] text-[#111319]">
                      Book a free trial
                    </div>
                    <div className="grid grid-cols-3 gap-[0.4rem]" aria-hidden="true">
                      <span className="block h-9 rounded-[3px] bg-[#252b36]" />
                      <span className="block h-9 rounded-[3px] bg-[#252b36]" />
                      <span className="block h-9 rounded-[3px] bg-[#252b36]" />
                    </div>
                  </div>
                </div>
                <div className="flex flex-1 flex-col px-1 pb-[0.35rem] pt-[1.1rem]">
                  <h3 className="mb-[0.35rem] text-[1.05rem] font-bold text-[#111319]">
                    Gym
                  </h3>
                  <p className="mb-[1.15rem] flex-1 text-[0.84rem] leading-normal text-[#5d6470]">
                    Plans, class timetable, trainers and free trial booking.
                  </p>
                  <a
                    href="#book-a-demo"
                    className="inline-flex w-fit items-center justify-center rounded-md bg-[#0f1218] px-[1.15rem] py-[0.6rem] text-[0.82rem] font-semibold text-white transition-colors hover:bg-[#1c212c]"
                  >
                    View live demo
                  </a>
                </div>
              </article>

              {/* Salon */}
              <article className="flex flex-col rounded-xl border border-[#e6e8ec] bg-white p-[0.95rem]">
                <div className="overflow-hidden rounded-lg border border-[#e9ebef]">
                  <div className="flex items-center gap-2 bg-[#e7e9ee] px-[0.6rem] py-[0.36rem]">
                    <span
                      className="inline-flex items-center gap-[0.32rem]"
                      aria-hidden="true"
                    >
                      <span className="block h-[5.5px] w-[5.5px] rounded-full bg-[#c7ccd6]" />
                      <span className="block h-[5.5px] w-[5.5px] rounded-full bg-[#c7ccd6]" />
                      <span className="block h-[5.5px] w-[5.5px] rounded-full bg-[#c7ccd6]" />
                    </span>
                    <span className="text-[0.56rem] font-medium text-[#5c6370]">
                      lumi.elite.com
                    </span>
                  </div>
                  <div className="bg-[#faf0f5] px-[0.78rem] pb-[0.8rem] pt-[0.72rem]">
                    <div className="mb-2 text-[0.62rem] font-bold text-[#7b2253]">
                      Lumi Salon
                    </div>
                    <div className="mb-[0.55rem] rounded bg-[#7b2253] px-3 py-[1.05rem] text-[0.78rem] font-bold tracking-[-0.01em] text-white">
                      Book your appointment
                    </div>
                    <div className="grid grid-cols-3 gap-[0.4rem]" aria-hidden="true">
                      <span className="block h-9 rounded-[3px] bg-[#ecd0df]" />
                      <span className="block h-9 rounded-[3px] bg-[#ecd0df]" />
                      <span className="block h-9 rounded-[3px] bg-[#ecd0df]" />
                    </div>
                  </div>
                </div>
                <div className="flex flex-1 flex-col px-1 pb-[0.35rem] pt-[1.1rem]">
                  <h3 className="mb-[0.35rem] text-[1.05rem] font-bold text-[#111319]">
                    Salon
                  </h3>
                  <p className="mb-[1.15rem] flex-1 text-[0.84rem] leading-normal text-[#5d6470]">
                    Service menu, offers, stylists and appointment requests.
                  </p>
                  <a
                    href="#book-a-demo"
                    className="inline-flex w-fit items-center justify-center rounded-md bg-[#0f1218] px-[1.15rem] py-[0.6rem] text-[0.82rem] font-semibold text-white transition-colors hover:bg-[#1c212c]"
                  >
                    View live demo
                  </a>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Everything a local business needs */}
        <section className="bg-white py-14 sm:py-[4.75rem]">
          <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
            <h2 className="mb-8 text-[2.05rem] font-bold leading-[1.2] tracking-[-0.025em] text-[#111319]">
              Everything a local business needs
            </h2>

            <div className="grid grid-cols-1 gap-[1.35rem] lg:grid-cols-3">
              {[
                {
                  title: "Your own web address",
                  desc: "A subdomain such as hk.elite.com, live from day one.",
                },
                {
                  title: "Admin panel",
                  desc: "Edit, update, delete and monitor your site any time.",
                },
                {
                  title: "Enquiry inbox",
                  desc: "Every request from your site lands in one place.",
                },
                {
                  title: "Photos and videos",
                  desc: "Show your work with a gallery and YouTube videos.",
                },
                {
                  title: "WhatsApp button",
                  desc: "Customers message you in one tap, right from your site.",
                },
                {
                  title: "Google reviews",
                  desc: "Show what customers say about you, automatically.",
                },
              ].map((feature) => (
                <article
                  key={feature.title}
                  className="rounded-[10px] border border-[#e6e8ec] bg-white px-[1.4rem] pb-[1.55rem] pt-[1.45rem]"
                >
                  <h3 className="mb-[0.42rem] text-[0.96rem] font-bold text-[#111319]">
                    {feature.title}
                  </h3>
                  <p className="text-[0.84rem] leading-[1.52] text-[#5d6470]">
                    {feature.desc}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Simple plans */}
        <section id="plans" className="bg-[#f4f5f7] py-14 sm:py-[4.75rem]">
          <div className="mx-auto w-full max-w-[1120px] px-5 sm:px-8">
            <h2 className="mb-[0.45rem] text-[2.05rem] font-bold leading-[1.2] tracking-[-0.025em] text-[#111319]">
              Simple plans
            </h2>
            <p className="mb-9 max-w-[560px] text-[0.9rem] text-[#5d6470]">
              Pay monthly or yearly. Prices are placeholders for now.
            </p>

            <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3">
              {/* Normal */}
              <article className="rounded-xl border border-[#e6e8ec] bg-white px-7 pb-[2.15rem] pt-[1.85rem]">
                <h3 className="mb-[0.85rem] text-[1.05rem] font-bold text-[#111319]">
                  Normal
                </h3>
                <div className="flex flex-wrap items-baseline gap-[0.35rem]">
                  <span className="text-[1.65rem] font-normal leading-[1.15] tracking-[-0.02em] text-[#111319]">
                    [YOUR PRICE]
                  </span>
                  <span className="text-[0.78rem] text-[#5d6470]">/ month</span>
                </div>
                <p className="mb-[1.35rem] mt-1 text-[0.72rem] text-[#5d6470]">
                  or [YOUR PRICE] / year
                </p>
                <ul className="flex flex-col gap-[0.55rem]">
                  {[
                    "Your own subdomain",
                    "Admin panel",
                    "Gallery and enquiry inbox",
                    "Contact and opening hours",
                  ].map((item) => (
                    <li
                      key={item}
                      className="relative pl-[0.9rem] text-[0.82rem] leading-[1.45] text-[#3f4654] before:absolute before:left-0 before:top-[0.52em] before:h-1 before:w-1 before:rounded-full before:bg-[#3f4654] before:content-['']"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </article>

              {/* Pro */}
              <article className="rounded-xl border border-[#0f1218] bg-[#0f1218] px-7 pb-[2.15rem] pt-[1.85rem] text-white">
                <p className="mb-[0.4rem] text-[0.64rem] font-bold uppercase tracking-[0.06em] text-[#e5b84b]">
                  Most popular
                </p>
                <h3 className="mb-[0.85rem] text-[1.05rem] font-bold text-white">
                  Pro
                </h3>
                <div className="flex flex-wrap items-baseline gap-[0.35rem]">
                  <span className="text-[1.65rem] font-normal leading-[1.15] tracking-[-0.02em] text-white">
                    [YOUR PRICE]
                  </span>
                  <span className="text-[0.78rem] text-[#9ea5b3]">/ month</span>
                </div>
                <p className="mb-[1.35rem] mt-1 text-[0.72rem] text-[#9ea5b3]">
                  or [YOUR PRICE] / year
                </p>
                <ul className="flex flex-col gap-[0.55rem]">
                  {[
                    "Everything in Normal",
                    "Google reviews",
                    "WhatsApp share of your specials",
                    "Extra branches",
                  ].map((item) => (
                    <li
                      key={item}
                      className="relative pl-[0.9rem] text-[0.82rem] leading-[1.45] text-[#d6dbe4] before:absolute before:left-0 before:top-[0.52em] before:h-1 before:w-1 before:rounded-full before:bg-[#d6dbe4] before:content-['']"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </article>

              {/* Super */}
              <article className="rounded-xl border border-[#e6e8ec] bg-white px-7 pb-[2.15rem] pt-[1.85rem]">
                <h3 className="mb-[0.85rem] text-[1.05rem] font-bold text-[#111319]">
                  Super
                </h3>
                <div className="flex flex-wrap items-baseline gap-[0.35rem]">
                  <span className="text-[1.65rem] font-normal leading-[1.15] tracking-[-0.02em] text-[#111319]">
                    [YOUR PRICE]
                  </span>
                  <span className="text-[0.78rem] text-[#5d6470]">/ month</span>
                </div>
                <p className="mb-[1.35rem] mt-1 text-[0.72rem] text-[#5d6470]">
                  or [YOUR PRICE] / year
                </p>
                <ul className="flex flex-col gap-[0.55rem]">
                  {[
                    "Everything in Pro",
                    "Your own custom domain",
                    'No "Powered by Elite" link',
                    "Priority support",
                  ].map((item) => (
                    <li
                      key={item}
                      className="relative pl-[0.9rem] text-[0.82rem] leading-[1.45] text-[#3f4654] before:absolute before:left-0 before:top-[0.52em] before:h-1 before:w-1 before:rounded-full before:bg-[#3f4654] before:content-['']"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* Questions we hear */}
        <section id="faq" className="bg-white pb-[4.5rem] pt-20">
          <div className="mx-auto w-full max-w-[780px] px-5 sm:px-8">
            <h2 className="mb-[1.65rem] text-[2.05rem] font-bold leading-[1.2] tracking-[-0.025em] text-[#111319]">
              Questions we hear
            </h2>

            <div className="border-t border-[#eceef2]">
              {[
                {
                  q: "Do I need technical skills?",
                  a: "No. We set everything up, and you update content from a simple admin panel.",
                },
                {
                  q: "Can I use my own domain later?",
                  a: "Yes, on the Super plan you can connect your own domain.",
                },
                {
                  q: "How do I pay?",
                  a: "You pay us directly, monthly or yearly. There is no online checkout on the site.",
                },
                {
                  q: "What if I stop paying?",
                  a: "Your site shows a temporarily unavailable page until your plan is active again.",
                },
              ].map((item) => (
                <div key={item.q} className="border-b border-[#eceef2] py-[1.2rem]">
                  <h3 className="mb-[0.35rem] text-[0.95rem] font-bold text-[#111319]">
                    {item.q}
                  </h3>
                  <p className="text-[0.84rem] leading-normal text-[#5d6470]">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Book a demo */}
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
      </main>

      <footer className="bg-[#07080a] py-[1.65rem] text-white">
        <div className="mx-auto flex w-full max-w-[1120px] flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-center sm:px-8">
          <a href="#" className="text-[0.92rem] font-bold text-white">
            Elite
          </a>
          <div className="flex items-center gap-[1.45rem]">
            <a
              href="#terms"
              className="text-[0.75rem] text-[#9ba2af] transition-colors hover:text-white"
            >
              Terms
            </a>
            <a
              href="#privacy"
              className="text-[0.75rem] text-[#9ba2af] transition-colors hover:text-white"
            >
              Privacy
            </a>
            <a
              href="#book-a-demo"
              className="text-[0.75rem] text-[#9ba2af] transition-colors hover:text-white"
            >
              Contact
            </a>
          </div>
          <p className="text-[0.75rem] text-[#9ba2af]">
            © Elite. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

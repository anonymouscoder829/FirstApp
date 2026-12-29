import { siteConfig } from "@/config/site";

export function MarketingHeader() {
  return (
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
          <span>{siteConfig.name}</span>
        </a>

        <nav
          className="hidden items-center gap-[1.65rem] sm:flex"
          aria-label="Main navigation"
        >
          {siteConfig.navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[0.85rem] text-[#d4d8e0] transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <a
          href="#book-a-demo"
          className="inline-flex items-center justify-center whitespace-nowrap rounded-md bg-[#e5b84b] px-5 py-[0.62rem] text-[0.85rem] font-semibold text-[#0f1218] transition-colors hover:bg-[#d8aa3d]"
        >
          Book a demo
        </a>
      </div>
    </header>
  );
}

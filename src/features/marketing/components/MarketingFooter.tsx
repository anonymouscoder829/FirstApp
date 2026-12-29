import { siteConfig } from "@/config/site";

export function MarketingFooter() {
  return (
    <footer className="bg-[#07080a] py-[1.65rem] text-white">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-center sm:px-8">
        <a href="#" className="text-[0.92rem] font-bold text-white">
          {siteConfig.name}
        </a>
        <div className="flex items-center gap-[1.45rem]">
          {siteConfig.footerLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[0.75rem] text-[#9ba2af] transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </div>
        <p className="text-[0.75rem] text-[#9ba2af]">{siteConfig.copyright}</p>
      </div>
    </footer>
  );
}

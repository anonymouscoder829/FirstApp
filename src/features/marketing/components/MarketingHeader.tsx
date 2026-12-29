"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

export function MarketingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let ticking = false;

    function handleScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 8);
        ticking = false;
      });
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-colors duration-150",
        scrolled || menuOpen
          ? "border-b border-[#e6e8ec] bg-white/92 backdrop-blur-md"
          : "border-b border-transparent bg-white"
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1120px] items-center justify-between gap-6 px-5 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[15px] font-semibold tracking-[-0.02em] text-[#111827]"
        >
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#111318]">
            <span className="block h-2 w-2 rotate-45 rounded-[1px] bg-[#e5b84b]" />
          </span>
          <span>{siteConfig.name}</span>
        </Link>

        <nav
          className="hidden items-center gap-7 md:flex"
          aria-label="Main navigation"
        >
          {siteConfig.navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[13.5px] font-medium text-[#525866] transition-colors hover:text-[#111827]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/#book-a-demo"
            className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-md bg-[#111827] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#1f2937]"
          >
            Book a demo
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#e5e7eb] text-[#374151] transition-colors hover:bg-[#f3f4f6] md:hidden"
          >
            {menuOpen ? (
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            ) : (
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-[#eceef2] bg-white px-5 pb-4 pt-2 md:hidden"
        >
          <div className="flex flex-col gap-0.5">
            {siteConfig.navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-3 py-2 text-[14px] font-medium text-[#374151] hover:bg-[#f3f4f6] hover:text-[#111827]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/preview"
              onClick={() => setMenuOpen(false)}
              className="rounded-md px-3 py-2 text-[14px] font-medium text-[#111827] hover:bg-[#f3f4f6]"
            >
              Browse all themes →
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}

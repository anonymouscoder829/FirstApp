"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getBookThemeHref } from "@/lib/preview";
import type { BusinessCategory } from "@/types/template";

interface PreviewFloatingBarProps {
  category: BusinessCategory;
  slug: string;
  themeName: string;
  businessTypeLabel: string;
}

/**
 * Floating navigation & conversion bar for standalone preview pages.
 * Automatically stays hidden when embedded inside the landing page's iframe modal (?embed=1).
 */
export function PreviewFloatingBar({
  category,
  slug,
  themeName,
  businessTypeLabel,
}: PreviewFloatingBarProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const isEmbedParam = params.get("embed") === "1";
    const isInFrame = window.self !== window.top;
    if (!isEmbedParam && !isInFrame) {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  return (
    <aside
      aria-label="Preview navigation"
      className="fixed bottom-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-[660px] -translate-x-1/2 flex-wrap items-center justify-between gap-2.5 rounded-full border border-[#2b313d] bg-[#0f1218]/95 px-3 py-2 text-[0.78rem] text-white shadow-[0_14px_38px_rgba(0,0,0,0.34)] backdrop-blur-sm sm:flex-nowrap sm:px-4"
    >
      <div className="flex items-center gap-2.5">
        <Link
          href="/#themes"
          className="font-semibold text-[#d4d8e0] transition-colors hover:text-white"
        >
          ← Themes
        </Link>
        <span className="text-[#454d5c]" aria-hidden="true">
          |
        </span>
        <Link
          href="/preview"
          className="hidden font-medium text-[#d4d8e0] transition-colors hover:text-white sm:inline"
        >
          All templates
        </Link>
        <span className="hidden text-[#454d5c] sm:inline" aria-hidden="true">
          |
        </span>
        <span className="truncate font-semibold text-white">
          {themeName}
          <span className="ml-1.5 hidden font-normal text-[#9aa3b2] sm:inline">
            · {businessTypeLabel}
          </span>
        </span>
      </div>

      <Link
        href={getBookThemeHref(category, slug)}
        className="inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[#e5b84b] px-4 py-1.5 text-[0.76rem] font-semibold text-[#0f1218] transition-colors hover:bg-[#d8aa3d]"
      >
        Book this theme
      </Link>
    </aside>
  );
}

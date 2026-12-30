"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

interface BrandLogoProps {
  src: string | null;
  alt: string;
  wordmark: string;
  eager?: boolean;
  className?: string;
  wordmarkClassName?: string;
}

/**
 * Safe brand logo renderer:
 *  - Bounds height & width so tall/wide uploads never stretch the navbar or footer.
 *  - Falls back cleanly to a typographic wordmark if no logo is uploaded or if URL breaks.
 */
export function BrandLogo({
  src,
  alt,
  wordmark,
  eager = false,
  className,
  wordmarkClassName,
}: BrandLogoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;

  if (showImage && src) {
    return (
      <img
        src={src}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        onError={() => setFailedSrc(src)}
        className={cn(
          "h-9 w-auto max-w-[180px] object-contain sm:h-10",
          className
        )}
      />
    );
  }

  return (
    <span
      className={cn(
        "truncate text-[1.125rem] leading-tight [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)] [letter-spacing:var(--tpl-letter-spacing)] [text-transform:var(--tpl-heading-transform)]",
        wordmarkClassName
      )}
    >
      {wordmark}
    </span>
  );
}

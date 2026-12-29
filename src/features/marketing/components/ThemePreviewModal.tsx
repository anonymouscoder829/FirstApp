"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { getThemePreviewPath, getThemeSharePath } from "@/lib/preview";
import { useDemoSelection } from "./DemoSelectionContext";

type ViewportMode = "desktop" | "mobile";

const PHONE_SCREEN_W = 390;
const PHONE_SCREEN_H = 780;
const PHONE_BEZEL = 12;
const PHONE_FRAME_W = PHONE_SCREEN_W + PHONE_BEZEL * 2;
const PHONE_FRAME_H = PHONE_SCREEN_H + PHONE_BEZEL * 2;

export function ThemePreviewModal() {
  const ctx = useDemoSelection();
  const modalTheme = ctx?.modalTheme ?? null;
  const modalList = ctx?.modalList ?? [];
  const navigateModalTheme = ctx?.navigateModalTheme;
  const closePreviewModal = ctx?.closePreviewModal;
  const selectThemeForBooking = ctx?.selectThemeForBooking;

  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeSlow, setIframeSlow] = useState(false);
  const [copied, setCopied] = useState(false);
  const [mobileInfoOpen, setMobileInfoOpen] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [phoneScale, setPhoneScale] = useState(0.72);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const desktopCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const mobileCloseBtnRef = useRef<HTMLButtonElement | null>(null);

  const currentIndex = modalTheme
    ? modalList.findIndex((item) => item.key === modalTheme.key)
    : -1;
  const canNavigate = modalList.length > 1 && currentIndex >= 0;

  const goPrev = useCallback(() => {
    if (!canNavigate || !navigateModalTheme) return;
    const prev = modalList[(currentIndex - 1 + modalList.length) % modalList.length];
    navigateModalTheme(prev);
  }, [canNavigate, currentIndex, modalList, navigateModalTheme]);

  const goNext = useCallback(() => {
    if (!canNavigate || !navigateModalTheme) return;
    const next = modalList[(currentIndex + 1) % modalList.length];
    navigateModalTheme(next);
  }, [canNavigate, currentIndex, modalList, navigateModalTheme]);

  // Reset per-theme transient UI states cleanly when theme changes.
  useEffect(() => {
    setIframeLoaded(false);
    setIframeSlow(false);
    setCopied(false);
    setMobileInfoOpen(false);
  }, [modalTheme?.key, reloadNonce]);

  // Reset iframe loading state when toggling between Desktop and Mobile frames.
  useEffect(() => {
    setIframeLoaded(false);
    setIframeSlow(false);
  }, [viewport]);

  // Keep mobile phone mockup scaled cleanly to exact 1:2 phone proportions on any screen height.
  useEffect(() => {
    if (!modalTheme || viewport !== "mobile") return;
    const stage = stageRef.current;
    if (!stage) return;

    function updateScale() {
      if (!stage) return;
      const availableW = Math.max(0, stage.clientWidth - 44);
      const availableH = Math.max(0, stage.clientHeight - 32);
      const next = Math.min(
        1,
        availableW / (PHONE_FRAME_W + 8),
        availableH / PHONE_FRAME_H
      );
      setPhoneScale(Math.max(0.42, next));
    }

    updateScale();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateScale);
      return () => window.removeEventListener("resize", updateScale);
    }

    const observer = new ResizeObserver(updateScale);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [modalTheme, viewport]);

  // Warn gently if an iframe takes unusually long to finish loading.
  useEffect(() => {
    if (!modalTheme || iframeLoaded) return;
    const timer = window.setTimeout(() => setIframeSlow(true), 7000);
    return () => window.clearTimeout(timer);
  }, [modalTheme, iframeLoaded, reloadNonce, viewport]);

  // Lock background scroll and focus visible close button only when opening/closing.
  const isModalOpen = Boolean(modalTheme);
  useEffect(() => {
    if (!isModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    if (isDesktop) {
      desktopCloseBtnRef.current?.focus();
    } else {
      mobileCloseBtnRef.current?.focus();
    }

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isModalOpen]);

  // Keyboard handling: Escape to close, arrows to browse themes, Tab focus trap.
  useEffect(() => {
    if (!modalTheme) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        closePreviewModal?.();
        return;
      }

      if (e.key === "ArrowLeft" && canNavigate) {
        e.preventDefault();
        goPrev();
        return;
      }

      if (e.key === "ArrowRight" && canNavigate) {
        e.preventDefault();
        goNext();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [modalTheme, closePreviewModal, canNavigate, goPrev, goNext]);

  async function handleCopyLink() {
    if (!modalTheme || typeof window === "undefined") return;
    const shareUrl = `${window.location.origin}${getThemeSharePath(
      modalTheme.template.category,
      modalTheme.template.slug
    )}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copy this demo link:", shareUrl);
    }
  }

  if (!modalTheme) return null;

  const { template } = modalTheme;
  const embedSrc = getThemePreviewPath(template.category, template.slug, {
    embed: true,
  });
  const fullViewHref = getThemePreviewPath(template.category, template.slug);
  const swatches = [
    { label: "Background", color: template.colors.bg },
    { label: "Hero", color: template.colors.heroBg },
    { label: "Accent", color: template.colors.accent },
    { label: "Surface", color: template.colors.surfaceAlt },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090b10]/75 p-0 backdrop-blur-[3px] sm:p-4 lg:p-6"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) closePreviewModal?.();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="theme-preview-modal-title"
        className="relative flex h-full w-full flex-col overflow-hidden bg-white shadow-[0_30px_90px_rgba(0,0,0,0.45)] sm:h-[92vh] sm:max-h-[890px] sm:max-w-[1360px] sm:rounded-2xl lg:flex-row"
      >
        {/* LEFT: Live preview stage */}
        <div className="flex min-h-0 flex-1 flex-col bg-[#eef0f3]">
          {/* Stage toolbar */}
          <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#dde1e8] bg-white px-3.5 sm:px-5">
            <div className="flex min-w-0 items-center gap-2.5">
              {/* Prev / Next theme switcher */}
              {canNavigate && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous theme"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#dde1e8] bg-white text-[#111319] transition-colors hover:bg-[#f4f5f7]"
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next theme"
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#dde1e8] bg-white text-[#111319] transition-colors hover:bg-[#f4f5f7]"
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                  <span className="ml-1 hidden text-[0.75rem] font-medium tabular-nums text-[#5d6470] sm:inline">
                    {currentIndex + 1} / {modalList.length}
                  </span>
                </div>
              )}

              {/* Simulated subdomain pill */}
              <div className="hidden min-w-0 items-center gap-2 rounded-full border border-[#e3e6ec] bg-[#f6f7f9] px-3 py-1 text-[0.74rem] font-medium text-[#4a5160] md:flex">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#22c55e]" />
                <span className="truncate">{modalTheme.sampleSubdomain}</span>
              </div>

              {/* Compact theme name on mobile */}
              <div className="min-w-0 lg:hidden">
                <p className="truncate text-[0.86rem] font-bold text-[#111319]">
                  {template.name}
                </p>
                <p className="text-[0.68rem] text-[#5d6470]">
                  {modalTheme.businessTypeLabel}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Desktop / Mobile preview toggle */}
              <div
                className="hidden items-center rounded-lg border border-[#dde1e8] bg-[#f4f5f7] p-0.5 sm:inline-flex"
                role="group"
                aria-label="Preview screen size"
              >
                <button
                  type="button"
                  onClick={() => setViewport("desktop")}
                  aria-pressed={viewport === "desktop"}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-[0.74rem] font-semibold transition-colors",
                    viewport === "desktop"
                      ? "bg-white text-[#111319] shadow-sm"
                      : "text-[#5d6470] hover:text-[#111319]"
                  )}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="20" height="14" x="2" y="3" rx="2" />
                    <path d="M8 21h8" />
                    <path d="M12 17v4" />
                  </svg>
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setViewport("mobile")}
                  aria-pressed={viewport === "mobile"}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-[0.74rem] font-semibold transition-colors",
                    viewport === "mobile"
                      ? "bg-white text-[#111319] shadow-sm"
                      : "text-[#5d6470] hover:text-[#111319]"
                  )}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
                    <path d="M12 18h.01" />
                  </svg>
                  Mobile
                </button>
              </div>

              {/* Close button (mobile sits here; desktop also mirrors in right panel) */}
              <button
                ref={mobileCloseBtnRef}
                type="button"
                onClick={() => closePreviewModal?.()}
                aria-label="Close theme preview"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#dde1e8] bg-white text-[#111319] transition-colors hover:bg-[#f4f5f7] lg:hidden"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Iframe canvas */}
          <div
            ref={stageRef}
            className={cn(
              "relative flex min-h-0 flex-1 items-center justify-center overflow-hidden",
              viewport === "mobile"
                ? "bg-[#e9ecf1] bg-[radial-gradient(#cfd5df_1px,transparent_1px)] [background-size:18px_18px] p-4"
                : "bg-[#eef0f3] p-3 sm:p-5"
            )}
          >
            {viewport === "mobile" ? (
              <>
                {/* Outer slot matches the exact scaled dimensions so centering is pixel-accurate */}
                <div
                  className="relative shrink-0"
                  style={{
                    width: PHONE_FRAME_W * phoneScale,
                    height: PHONE_FRAME_H * phoneScale,
                  }}
                >
                  <div
                    className="relative flex origin-top-left flex-col rounded-[54px] bg-gradient-to-b from-[#2b2f38] via-[#171a21] to-[#232730] shadow-[0_32px_70px_-12px_rgba(9,11,16,0.45),0_0_0_1px_rgba(255,255,255,0.12)_inset,0_0_0_2px_rgba(15,18,24,0.85)]"
                    style={{
                      width: PHONE_FRAME_W,
                      height: PHONE_FRAME_H,
                      padding: PHONE_BEZEL,
                      transform: `scale(${phoneScale})`,
                    }}
                  >
                    {/* Side hardware buttons */}
                    <span
                      aria-hidden="true"
                      className="absolute -left-[4px] top-[128px] h-7 w-[3px] rounded-l-sm bg-[#3a404d]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -left-[4px] top-[174px] h-12 w-[3px] rounded-l-sm bg-[#3a404d]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -left-[4px] top-[234px] h-12 w-[3px] rounded-l-sm bg-[#3a404d]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -right-[4px] top-[192px] h-16 w-[3px] rounded-r-sm bg-[#3a404d]"
                    />

                    {/* Inner screen */}
                    <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[42px] bg-white ring-1 ring-black/40">
                      {/* iOS-style status bar + Dynamic Island */}
                      <div
                        className="relative flex h-[40px] shrink-0 items-center justify-between bg-white px-7 pt-1 text-[#111319]"
                        aria-hidden="true"
                      >
                        <span className="text-[13px] font-semibold tracking-[-0.02em]">
                          9:41
                        </span>
                        <span className="absolute left-1/2 top-[9px] flex h-[24px] w-[96px] -translate-x-1/2 items-center justify-end rounded-full bg-[#0c0d10] pr-2.5">
                          <span className="h-[8px] w-[8px] rounded-full bg-[#1e293b] ring-1 ring-[#334155]/70" />
                        </span>
                        <div className="flex items-center gap-1.5">
                          {/* Signal bars */}
                          <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor">
                            <rect x="0" y="7" width="2.4" height="4" rx="0.7" />
                            <rect x="4" y="5" width="2.4" height="6" rx="0.7" />
                            <rect x="8" y="2.5" width="2.4" height="8.5" rx="0.7" />
                            <rect x="12" y="0" width="2.4" height="11" rx="0.7" />
                          </svg>
                          {/* Battery */}
                          <svg width="21" height="11" viewBox="0 0 21 11" fill="none">
                            <rect
                              x="0.7"
                              y="0.7"
                              width="17.2"
                              height="9.6"
                              rx="2.6"
                              stroke="currentColor"
                              strokeOpacity="0.45"
                              strokeWidth="1.2"
                            />
                            <rect x="2.6" y="2.6" width="13.4" height="5.8" rx="1.2" fill="currentColor" />
                            <path
                              d="M19.3 3.6v3.8c.7-.2 1.2-.9 1.2-1.9s-.5-1.7-1.2-1.9Z"
                              fill="currentColor"
                              fillOpacity="0.45"
                            />
                          </svg>
                        </div>
                      </div>

                      {/* Mobile browser address bar */}
                      <div
                        className="flex h-[34px] shrink-0 items-center justify-center border-b border-[#e9ecf1] bg-[#f8f9fb] px-4"
                        aria-hidden="true"
                      >
                        <div className="flex w-full max-w-[260px] items-center justify-center gap-1.5 rounded-full bg-[#eef0f4] px-3 py-1 text-[11px] font-medium text-[#4a5160]">
                          <svg
                            width="9"
                            height="9"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="text-[#22c55e]"
                          >
                            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                          </svg>
                          <span className="truncate">{modalTheme.sampleSubdomain}</span>
                        </div>
                      </div>

                      {/* Live 390px mobile viewport */}
                      <div className="relative min-h-0 flex-1 overflow-hidden bg-white">
                        {!iframeLoaded && (
                          <div
                            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 px-6 text-center"
                            style={{ backgroundColor: template.colors.bg }}
                          >
                            <div
                              className="h-8 w-8 animate-spin rounded-full border-2 border-black/15"
                              style={{ borderTopColor: template.colors.accent }}
                            />
                            <p
                              className="text-[13px] font-medium"
                              style={{ color: template.colors.text }}
                            >
                              Loading {template.name}…
                            </p>
                            {iframeSlow && (
                              <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setReloadNonce((n) => n + 1)}
                                  className="cursor-pointer rounded-md border border-black/15 bg-white/90 px-3 py-1.5 text-[12px] font-semibold text-[#111319] hover:bg-white"
                                >
                                  Retry
                                </button>
                                <a
                                  href={fullViewHref}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="rounded-md bg-[#0f1218] px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-[#1c212c]"
                                >
                                  Full view ↗
                                </a>
                              </div>
                            )}
                          </div>
                        )}
                        <iframe
                          key={`${modalTheme.key}-${reloadNonce}-mobile`}
                          src={embedSrc}
                          title={`${template.name} mobile website preview`}
                          onLoad={() => {
                            setIframeLoaded(true);
                            setIframeSlow(false);
                          }}
                          className="h-full w-full border-0 bg-white"
                        />
                      </div>

                      {/* Bottom home indicator bar */}
                      <div
                        className="flex h-[22px] shrink-0 items-center justify-center border-t border-[#f0f2f5] bg-white"
                        aria-hidden="true"
                      >
                        <span className="h-[4px] w-[124px] rounded-full bg-[#111319]/85" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Subtle viewport label */}
                <span className="pointer-events-none absolute bottom-3 left-4 hidden rounded-full border border-[#d6dae2] bg-white/90 px-2.5 py-0.5 text-[0.68rem] font-medium tabular-nums text-[#5d6470] shadow-sm sm:inline-flex">
                  iPhone preview · {PHONE_SCREEN_W} × {PHONE_SCREEN_H}
                </span>
              </>
            ) : (
              <div className="relative h-full w-full overflow-hidden rounded-xl border border-[#d6dae2] bg-white shadow-[0_12px_36px_rgba(15,18,24,0.08)]">
                {/* Loading skeleton overlay */}
                {!iframeLoaded && (
                  <div
                    className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 px-6 text-center"
                    style={{ backgroundColor: template.colors.bg }}
                  >
                    <div
                      className="h-8 w-8 animate-spin rounded-full border-2 border-black/15"
                      style={{ borderTopColor: template.colors.accent }}
                    />
                    <p
                      className="text-[0.84rem] font-medium"
                      style={{ color: template.colors.text }}
                    >
                      Loading {template.name} preview…
                    </p>
                    {iframeSlow && (
                      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setReloadNonce((n) => n + 1)}
                          className="cursor-pointer rounded-md border border-black/15 bg-white/90 px-3 py-1.5 text-[0.76rem] font-semibold text-[#111319] hover:bg-white"
                        >
                          Retry
                        </button>
                        <a
                          href={fullViewHref}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-md bg-[#0f1218] px-3 py-1.5 text-[0.76rem] font-semibold text-white hover:bg-[#1c212c]"
                        >
                          Open full preview ↗
                        </a>
                      </div>
                    )}
                  </div>
                )}

                <iframe
                  key={`${modalTheme.key}-${reloadNonce}-desktop`}
                  src={embedSrc}
                  title={`${template.name} live website preview`}
                  onLoad={() => {
                    setIframeLoaded(true);
                    setIframeSlow(false);
                  }}
                  className="h-full w-full border-0 bg-white"
                />
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Canva-style details & CTA panel (desktop) */}
        <aside className="hidden w-[340px] shrink-0 flex-col border-l border-[#e4e7ed] bg-white lg:flex xl:w-[360px]">
          <div className="flex h-14 items-center justify-between border-b border-[#eceef2] px-6">
            <span className="inline-flex items-center rounded-full bg-[#f4f5f7] px-2.5 py-0.5 text-[0.72rem] font-bold uppercase tracking-[0.06em] text-[#4a5160]">
              {modalTheme.businessTypeLabel}
            </span>
            <button
              ref={desktopCloseBtnRef}
              type="button"
              onClick={() => closePreviewModal?.()}
              aria-label="Close theme preview"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-transparent text-[#5d6470] transition-colors hover:border-[#dde1e8] hover:bg-[#f4f5f7] hover:text-[#111319]"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>

          <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
            <div>
              <h2
                id="theme-preview-modal-title"
                className="text-[1.45rem] font-bold leading-tight tracking-[-0.025em] text-[#111319]"
              >
                {template.name}
              </h2>
              <p className="mt-2 text-[0.84rem] leading-[1.55] text-[#5d6470]">
                {modalTheme.summary}
              </p>
            </div>

            {/* Color palette */}
            <div>
              <p className="mb-2 text-[0.68rem] font-bold uppercase tracking-[0.08em] text-[#7a818f]">
                Color palette
              </p>
              <div className="flex items-center gap-2.5">
                {swatches.map((swatch) => (
                  <div
                    key={swatch.label}
                    className="flex flex-col items-center gap-1"
                  >
                    <span
                      title={`${swatch.label}: ${swatch.color}`}
                      className="h-7 w-7 rounded-lg border border-black/10 shadow-sm"
                      style={{ backgroundColor: swatch.color }}
                    />
                    <span className="text-[0.62rem] text-[#7a818f]">
                      {swatch.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Layout style */}
            <div className="rounded-lg border border-[#eceef2] bg-[#f8f9fb] px-3 py-2.5">
              <p className="mb-0.5 text-[0.66rem] font-bold uppercase tracking-[0.08em] text-[#7a818f]">
                Layout style
              </p>
              <p className="text-[0.78rem] font-medium text-[#2c3340]">
                {modalTheme.layoutSummary}
              </p>
            </div>

            {/* Included features */}
            <div>
              <p className="mb-2 text-[0.68rem] font-bold uppercase tracking-[0.08em] text-[#7a818f]">
                Included with {modalTheme.businessTypeLabel}
              </p>
              <ul className="flex flex-col gap-1.5">
                {modalTheme.includedFeatures.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-[0.82rem] leading-snug text-[#373e4c]"
                  >
                    <span className="mt-[0.15rem] inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#e5b84b]/20 text-[#9c761b]">
                      <svg
                        width="10"
                        height="10"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    </span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sticky CTA footer */}
          <div className="flex flex-col gap-2.5 border-t border-[#eceef2] bg-[#fafbfc] p-5">
            <button
              type="button"
              onClick={() => selectThemeForBooking?.(modalTheme)}
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#e5b84b] px-4 text-[0.88rem] font-semibold text-[#0f1218] transition-colors hover:bg-[#d8aa3d]"
            >
              Book this theme
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={fullViewHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#d7dbe2] bg-white px-3 text-[0.78rem] font-semibold text-[#111319] transition-colors hover:bg-[#f4f5f7]"
              >
                Full view
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7 17 17 7" />
                  <path d="M7 7h10v10" />
                </svg>
              </a>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#d7dbe2] bg-white px-3 text-[0.78rem] font-semibold text-[#111319] transition-colors hover:bg-[#f4f5f7]"
              >
                {copied ? "Copied!" : "Copy link"}
              </button>
            </div>
            <p className="pt-0.5 text-center text-[0.7rem] text-[#7a818f]">
              Sample data shown. We replace it with your own content.
            </p>
          </div>
        </aside>

        {/* MOBILE: expandable info drawer + sticky bottom action bar */}
        <div className="shrink-0 border-t border-[#dde1e8] bg-white lg:hidden">
          {mobileInfoOpen && (
            <div className="max-h-[40vh] overflow-y-auto border-b border-[#eceef2] px-4 py-4">
              <p className="text-[0.84rem] leading-relaxed text-[#4a5160]">
                {modalTheme.summary}
              </p>
              <p className="mt-2.5 text-[0.74rem] font-medium text-[#7a818f]">
                {modalTheme.layoutSummary}
              </p>
              <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {modalTheme.includedFeatures.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-2 text-[0.78rem] text-[#2c3340]"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#e5b84b]" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center gap-2 p-3">
            <button
              type="button"
              onClick={() => selectThemeForBooking?.(modalTheme)}
              className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center rounded-lg bg-[#e5b84b] px-4 text-[0.84rem] font-semibold text-[#0f1218] transition-colors hover:bg-[#d8aa3d]"
            >
              Book this theme
            </button>
            <button
              type="button"
              onClick={() => setMobileInfoOpen((prev) => !prev)}
              aria-expanded={mobileInfoOpen}
              className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-[#d7dbe2] bg-white px-3 text-[0.8rem] font-semibold text-[#111319]"
            >
              {mobileInfoOpen ? "Hide info" : "Info"}
            </button>
            <a
              href={fullViewHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-[#d7dbe2] bg-white px-3 text-[0.8rem] font-semibold text-[#111319]"
            >
              Full view
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

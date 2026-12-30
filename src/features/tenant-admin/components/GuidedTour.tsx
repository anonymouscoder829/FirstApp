"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useTenantAdmin } from "../context/TenantAdminContext";
import type { AdminMessageKey } from "../i18n";

export interface GuidedTourStep {
  id: string;
  /** Ordered list of `data-tour` selectors; first visible match wins. */
  targets: string[];
  titleKey: AdminMessageKey;
  descKey: AdminMessageKey;
  preferredSide?: "right" | "bottom" | "left" | "top";
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface GuidedTourProps {
  open: boolean;
  steps: GuidedTourStep[];
  onFinish: () => void;
  onBeforeStep?: (step: GuidedTourStep, index: number) => void;
}

function findVisibleTarget(targets: string[]): HTMLElement | null {
  for (const key of targets) {
    const nodes = document.querySelectorAll<HTMLElement>(`[data-tour="${key}"]`);
    for (const el of nodes) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return el;
      }
    }
  }
  return null;
}

export function GuidedTour({
  open,
  steps,
  onFinish,
  onBeforeStep,
}: GuidedTourProps) {
  const { t } = useTenantAdmin();
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<SpotlightRect | null>(null);
  const [viewport, setViewport] = useState({ width: 1280, height: 800 });

  // Reset to step 0 whenever the tour opens
  useEffect(() => {
    if (open) setStepIndex(0);
  }, [open]);

  const currentStep = steps[stepIndex] ?? null;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex >= steps.length - 1;

  // Notify shell (e.g. switch to Dashboard on Step 1) via ref so inline callbacks don't re-fire
  const onBeforeStepRef = useRef(onBeforeStep);
  onBeforeStepRef.current = onBeforeStep;
  useEffect(() => {
    if (!open || !currentStep) return;
    onBeforeStepRef.current?.(currentStep, stepIndex);
  }, [open, currentStep, stepIndex]);

  const measure = useCallback(() => {
    if (!open || !currentStep) return;
    setViewport({ width: window.innerWidth, height: window.innerHeight });

    const el = findVisibleTarget(currentStep.targets);
    if (!el) {
      setRect(null);
      return;
    }

    const r = el.getBoundingClientRect();
    const pad = 6;
    setRect({
      top: Math.max(4, r.top - pad),
      left: Math.max(4, r.left - pad),
      width: Math.min(window.innerWidth - 8, r.width + pad * 2),
      height: Math.min(window.innerHeight - 8, r.height + pad * 2),
    });
  }, [open, currentStep]);

  // Smoothly scroll target into view when step changes, then re-measure
  useLayoutEffect(() => {
    if (!open || !currentStep) return;

    const el = findVisibleTarget(currentStep.targets);
    if (el) {
      const r = el.getBoundingClientRect();
      const outOfView = r.top < 64 || r.bottom > window.innerHeight - 76;
      if (outOfView) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    measure();
    const t1 = window.setTimeout(measure, 120);
    const t2 = window.setTimeout(measure, 340);

    const onResizeOrScroll = () => measure();
    window.addEventListener("resize", onResizeOrScroll);
    window.addEventListener("scroll", onResizeOrScroll, true);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("resize", onResizeOrScroll);
      window.removeEventListener("scroll", onResizeOrScroll, true);
    };
  }, [open, currentStep, measure]);

  // Keyboard navigation: Right / Enter -> Next, Left -> Back, Escape -> Skip/Close
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onFinish();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (isLast) onFinish();
        else setStepIndex((i) => Math.min(steps.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (!isFirst) setStepIndex((i) => Math.max(0, i - 1));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, isFirst, isLast, steps.length, onFinish]);

  const isMobile = viewport.width < 1024;

  // Smart desktop floating card placement with strict viewport edge clamping
  const desktopCardStyle = useMemo(() => {
    if (isMobile) return undefined;
    const cardW = 336;
    const estimatedCardH = 210;
    const gap = 14;
    const edge = 16;

    if (!rect) {
      return {
        top: "50%",
        left: "50%",
        width: `${cardW}px`,
        transform: "translate(-50%, -50%)",
      };
    }

    const side = currentStep?.preferredSide ?? "bottom";
    let top = rect.top + rect.height + gap;
    let left = rect.left;

    if (side === "right" && rect.left + rect.width + gap + cardW < viewport.width - edge) {
      left = rect.left + rect.width + gap;
      top = rect.top - 8;
    } else if (side === "left" && rect.left - gap - cardW > edge) {
      left = rect.left - gap - cardW;
      top = rect.top - 8;
    } else if (side === "top" && rect.top - gap - estimatedCardH > edge) {
      top = rect.top - gap - estimatedCardH;
      left = rect.left;
    } else {
      // Bottom placement; align right edge if target is near the right side of the screen
      top = rect.top + rect.height + gap;
      if (rect.left + cardW > viewport.width - edge) {
        left = rect.left + rect.width - cardW;
      }
      // If bottom overflows viewport, place above target
      if (top + estimatedCardH > viewport.height - edge) {
        top = Math.max(edge, rect.top - gap - estimatedCardH);
      }
    }

    // Clamp cleanly inside viewport bounds
    left = Math.min(Math.max(edge, left), viewport.width - cardW - edge);
    top = Math.min(Math.max(edge, top), viewport.height - estimatedCardH - edge);

    return {
      top: `${Math.round(top)}px`,
      left: `${Math.round(left)}px`,
      width: `${cardW}px`,
    };
  }, [isMobile, rect, viewport.width, viewport.height, currentStep?.preferredSide]);

  if (!open || !currentStep || steps.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-[70]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guided-tour-title"
    >
      {/* Click shield so stray background taps don't mutate the workspace */}
      <div
        className="fixed inset-0"
        onClick={(e) => e.stopPropagation()}
        style={
          rect
            ? undefined
            : { backgroundColor: "rgba(10, 14, 24, 0.58)" }
        }
      />

      {/* Animated spotlight cutout ring */}
      {rect && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-[10px] transition-all duration-300 ease-out"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            boxShadow:
              "0 0 0 9999px rgba(10, 14, 24, 0.56), 0 0 0 2px var(--adm-accent), 0 0 24px rgba(0, 0, 0, 0.25)",
          }}
        />
      )}

      {/* Floating themed guidance card */}
      <div
        style={desktopCardStyle}
        className={cn(
          "fixed z-[71] rounded-[var(--adm-radius-lg)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-5 text-[var(--adm-text)] shadow-[var(--adm-shadow)] transition-all duration-300 ease-out",
          isMobile && "inset-x-3 bottom-[74px]"
        )}
      >
        {/* Top row: Step pill + Skip */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-[var(--adm-accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--adm-accent-ink)]">
            {t("tourStepCounter", {
              step: stepIndex + 1,
              total: steps.length,
            })}
          </span>
          <button
            type="button"
            onClick={onFinish}
            className="cursor-pointer rounded-[var(--adm-radius-sm)] px-1.5 py-0.5 text-[12px] font-medium text-[var(--adm-muted)] transition-colors hover:text-[var(--adm-text)]"
          >
            {t("tourSkip")}
          </button>
        </div>

        {/* Step copy */}
        <h3
          id="guided-tour-title"
          className="mt-3 text-[15.5px] font-semibold leading-snug text-[var(--adm-text)]"
        >
          {t(currentStep.titleKey)}
        </h3>
        <p className="mt-1.5 text-[13px] leading-[1.55] text-[var(--adm-muted)]">
          {t(currentStep.descKey)}
        </p>

        {/* Footer: Progress dots + Back / Next */}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--adm-border-subtle)] pt-3.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {steps.map((s, idx) => (
              <span
                key={s.id}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-200",
                  idx === stepIndex
                    ? "w-4 bg-[var(--adm-accent)]"
                    : idx < stepIndex
                      ? "w-1.5 bg-[var(--adm-accent)]/45"
                      : "w-1.5 bg-[var(--adm-border)]"
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="inline-flex min-h-8 cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 py-1 text-[12.5px] font-medium leading-snug text-[var(--adm-text)] transition-colors hover:bg-[var(--adm-surface-hover)]"
              >
                {t("tourBack")}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) onFinish();
                else setStepIndex((i) => Math.min(steps.length - 1, i + 1));
              }}
              className="inline-flex min-h-8 cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] bg-[var(--adm-accent)] px-3.5 py-1 text-[12.5px] font-semibold leading-snug text-[var(--adm-accent-text)] transition-opacity hover:opacity-90"
            >
              {isLast ? t("tourFinish") : t("tourNext")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

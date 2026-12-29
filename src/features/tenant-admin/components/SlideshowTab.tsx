"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useTenantAdmin } from "../context/TenantAdminContext";
import type { TenantSlideItem } from "../types";
import { AdminButton, AdminCard, AdminSwitch, SectionHeader } from "./ui";

type SlideMode = "desktop" | "mobile";

export function SlideshowTab() {
  const { workspace, updateWorkspace } = useTenantAdmin();
  const [mode, setMode] = useState<SlideMode>("desktop");
  const blobUrlsRef = useRef<string[]>([]);

  // Revoke any object URLs created for local image previews on unmount.
  useEffect(() => {
    const urls = blobUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  if (!workspace) return null;

  const listKey = mode === "desktop" ? "desktopSlides" : "mobileSlides";
  const slides = workspace[listKey];
  const recommendedSize = mode === "desktop" ? "1920 × 700 px" : "1024 × 600 px";

  function handleUpload(id: string, file: File | null) {
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    blobUrlsRef.current.push(previewUrl);
    updateWorkspace(
      (prev) => ({
        ...prev,
        [listKey]: prev[listKey].map((s) =>
          s.id === id ? { ...s, imageUrl: previewUrl } : s
        ),
      }),
      "Slide image preview updated"
    );
  }

  function handleAddSlide() {
    if (slides.length >= 5) return;
    const newSlide: TenantSlideItem = {
      id: `sl-${Date.now()}`,
      eyebrow: "Featured",
      title: `New ${mode} slide`,
      ctaLabel: "Learn more",
      gradient: "linear-gradient(135deg, #374151, #111827)",
      imageUrl: null,
      enabled: true,
    };
    updateWorkspace(
      (prev) => ({ ...prev, [listKey]: [...prev[listKey], newSlide] }),
      "Slide added"
    );
  }

  function handleToggle(id: string) {
    updateWorkspace(
      (prev) => ({
        ...prev,
        [listKey]: prev[listKey].map((s) =>
          s.id === id ? { ...s, enabled: !s.enabled } : s
        ),
      }),
      "Slide visibility updated"
    );
  }

  function handleMove(index: number, delta: -1 | 1) {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= slides.length) return;
    updateWorkspace((prev) => {
      const copy = [...prev[listKey]];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return { ...prev, [listKey]: copy };
    }, "Slide reordered");
  }

  function handleDelete(id: string) {
    updateWorkspace(
      (prev) => ({
        ...prev,
        [listKey]: prev[listKey].filter((s) => s.id !== id),
      }),
      "Slide removed"
    );
  }

  return (
    <div>
      <SectionHeader
        title="Opening Slideshow"
        subtitle="Upload up to 5 desktop and 5 mobile banners for the top of your website."
        action={
          <AdminButton disabled={slides.length >= 5} onClick={handleAddSlide}>
            + Add slide ({slides.length}/5)
          </AdminButton>
        }
      />

      {/* Mode toggle + Interval control */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-1">
          {(
            [
              { id: "desktop", label: `Desktop (${workspace.desktopSlides.length}/5)` },
              { id: "mobile", label: `Mobile (${workspace.mobileSlides.length}/5)` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={cn(
                "cursor-pointer rounded-[var(--adm-radius-sm)] px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors",
                mode === tab.id
                  ? "bg-[var(--adm-accent)] text-[var(--adm-accent-text)]"
                  : "text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2.5 text-[13px] text-[var(--adm-muted)]">
          <span>Auto-slide every</span>
          <select
            value={workspace.slideshowIntervalSec}
            onChange={(e) =>
              updateWorkspace(
                (prev) => ({
                  ...prev,
                  slideshowIntervalSec: Number(e.target.value),
                }),
                "Slide speed saved"
              )
            }
            className="h-8 rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2 text-[13px] font-semibold text-[var(--adm-text)]"
          >
            {[3, 4, 5, 7, 10].map((sec) => (
              <option key={sec} value={sec}>
                {sec}s
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="mb-4 text-[12.5px] text-[var(--adm-muted)]">
        Recommended size for {mode} banners:{" "}
        <strong className="text-[var(--adm-text)]">{recommendedSize}</strong>
      </p>

      <div className="flex flex-col gap-4">
        {slides.map((slide, idx) => (
          <AdminCard
            key={slide.id}
            className="overflow-hidden sm:flex sm:items-stretch"
          >
            <div
              className="relative flex min-h-[140px] shrink-0 flex-col justify-end bg-cover bg-center p-4 text-white sm:w-[240px]"
              style={{
                background: slide.imageUrl
                  ? `linear-gradient(to top, rgba(0,0,0,0.65), rgba(0,0,0,0.15)), url(${slide.imageUrl}) center/cover`
                  : slide.gradient,
              }}
            >
              <span className="text-[10.5px] font-bold uppercase tracking-[0.06em] opacity-85">
                {slide.eyebrow}
              </span>
              <p className="text-[15px] font-bold leading-snug">{slide.title}</p>
            </div>

            <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[12px] font-medium text-[var(--adm-muted)]">
                    Slide {idx + 1} · Button: “{slide.ctaLabel}”
                  </p>
                  <p className="mt-0.5 text-[15px] font-semibold text-[var(--adm-text)]">
                    {slide.title}
                  </p>
                </div>
                <AdminSwitch
                  checked={slide.enabled}
                  onChange={() => handleToggle(slide.id)}
                  label={`Toggle slide ${idx + 1}`}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex h-8 cursor-pointer items-center rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-3 text-[12px] font-semibold text-[var(--adm-text)] hover:bg-[var(--adm-surface-alt)]">
                  Replace image
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleUpload(slide.id, e.target.files?.[0] ?? null)
                    }
                  />
                </label>

                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] disabled:opacity-35"
                  aria-label="Move slide up"
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={idx === slides.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] disabled:opacity-35"
                  aria-label="Move slide down"
                >
                  ↓
                </button>

                <AdminButton
                  variant="ghost"
                  size="sm"
                  className="ml-auto text-[var(--adm-danger-text)]"
                  onClick={() => handleDelete(slide.id)}
                >
                  Delete
                </AdminButton>
              </div>
            </div>
          </AdminCard>
        ))}
      </div>
    </div>
  );
}

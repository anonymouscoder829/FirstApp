"use client";

import { FormEvent, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useTenantAdmin } from "../context/TenantAdminContext";
import type { TenantSlideItem } from "../types";
import {
  AdminButton,
  AdminCard,
  AdminDrawer,
  AdminSwitch,
  ConfirmDialog,
  EmptyState,
  SectionHeader,
  inputCls,
  labelCls,
  textareaCls,
} from "./ui";

type SlideMode = "desktop" | "mobile";

const DEFAULT_GRADIENTS = [
  "linear-gradient(135deg, #1f2937, #111827)",
  "linear-gradient(135deg, #7c2d12, #431407)",
  "linear-gradient(135deg, #312e81, #1e1b4b)",
  "linear-gradient(135deg, #14532d, #052e16)",
  "linear-gradient(135deg, #831843, #500724)",
];

export function SlideshowTab() {
  const {
    workspace,
    tenantApi,
    uploadMedia,
    deleteMediaByUrl,
    patchWorkspace,
    showToast,
  } = useTenantAdmin();

  const [mode, setMode] = useState<SlideMode>("desktop");
  const [editing, setEditing] = useState<TenantSlideItem | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<TenantSlideItem | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);

  const [eyebrow, setEyebrow] = useState("");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [ctaLabel, setCtaLabel] = useState("Explore");
  const [gradient, setGradient] = useState(DEFAULT_GRADIENTS[0]);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const uploadedTempRef = useRef<string[]>([]);
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!workspace) return null;

  const listKey = mode === "desktop" ? "desktopSlides" : "mobileSlides";
  const slides = workspace[listKey];
  const recommendedSize = mode === "desktop" ? "1920 × 700 px" : "1024 × 600 px";

  function openNew() {
    if (slides.length >= 5) return;
    setEyebrow("Featured");
    setTitle("");
    setSubtitle("");
    setCtaLabel("Explore");
    setGradient(DEFAULT_GRADIENTS[slides.length % DEFAULT_GRADIENTS.length]);
    setImageUrl(null);
    uploadedTempRef.current = [];
    setEditing("new");
  }

  function openEdit(slide: TenantSlideItem) {
    setEyebrow(slide.eyebrow);
    setTitle(slide.title);
    setSubtitle(slide.subtitle ?? "");
    setCtaLabel(slide.ctaLabel);
    setGradient(slide.gradient || DEFAULT_GRADIENTS[0]);
    setImageUrl(slide.imageUrl ?? null);
    uploadedTempRef.current = [];
    setEditing(slide);
  }

  async function closeDrawerCleanup() {
    const temps = uploadedTempRef.current;
    uploadedTempRef.current = [];
    setEditing(null);
    for (const u of temps) await deleteMediaByUrl(u);
  }

  async function handleDrawerUpload(file: File | null) {
    if (!file) return;
    setUploading(true);
    const uploaded = await uploadMedia("slides", file);
    setUploading(false);
    if (!uploaded) return;
    uploadedTempRef.current.push(uploaded.publicUrl);
    setImageUrl(uploaded.publicUrl);
  }

  async function handleQuickReplaceImage(slide: TenantSlideItem, file: File | null) {
    if (!file) return;
    setBusyId(slide.id);
    const uploaded = await uploadMedia("slides", file);
    if (!uploaded) {
      setBusyId(null);
      return;
    }
    try {
      const updated = await tenantApi<TenantSlideItem>(
        `/api/tenant/slides/${slide.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ imageUrl: uploaded.publicUrl }),
        }
      );
      patchWorkspace((prev) => ({
        ...prev,
        [listKey]: prev[listKey].map((s) => (s.id === slide.id ? updated : s)),
      }));
      if (slide.imageUrl) await deleteMediaByUrl(slide.imageUrl);
      showToast("Slide image updated");
    } catch {
      await deleteMediaByUrl(uploaded.publicUrl);
    } finally {
      setBusyId(null);
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    const previousSavedUrl =
      editing && editing !== "new" ? editing.imageUrl ?? null : null;

    const payload = {
      device: mode,
      eyebrow: eyebrow.trim(),
      title: title.trim(),
      subtitle: subtitle.trim(),
      ctaLabel: ctaLabel.trim() || "Explore",
      gradient,
      imageUrl: imageUrl || null,
    };

    try {
      if (editing === "new") {
        const created = await tenantApi<TenantSlideItem>("/api/tenant/slides", {
          method: "POST",
          body: JSON.stringify({
            ...payload,
            position: slides.length,
            enabled: true,
          }),
        });
        patchWorkspace((prev) => ({
          ...prev,
          [listKey]: [...prev[listKey], created],
        }));
        showToast("Slide added");
      } else if (editing) {
        const updated = await tenantApi<TenantSlideItem>(
          `/api/tenant/slides/${editing.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
        patchWorkspace((prev) => ({
          ...prev,
          [listKey]: prev[listKey].map((s) => (s.id === editing.id ? updated : s)),
        }));
        showToast("Slide updated");
      }

      const tempsToClean = uploadedTempRef.current.filter((u) => u !== imageUrl);
      uploadedTempRef.current = [];
      setEditing(null);
      for (const u of tempsToClean) await deleteMediaByUrl(u);
      if (previousSavedUrl && previousSavedUrl !== imageUrl) {
        await deleteMediaByUrl(previousSavedUrl);
      }
    } catch {
      // Handled
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(slide: TenantSlideItem) {
    setBusyId(slide.id);
    try {
      const updated = await tenantApi<TenantSlideItem>(
        `/api/tenant/slides/${slide.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ enabled: !slide.enabled }),
        }
      );
      patchWorkspace((prev) => ({
        ...prev,
        [listKey]: prev[listKey].map((s) => (s.id === slide.id ? updated : s)),
      }));
      showToast(updated.enabled ? "Slide visible" : "Slide hidden");
    } catch {
      // Handled
    } finally {
      setBusyId(null);
    }
  }

  async function reorderSlides(fromIdx: number, toIdx: number) {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || toIdx >= slides.length) return;
    const reordered = [...slides];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);

    setBusyId(moved.id);
    try {
      await Promise.all(
        reordered.map((s, pos) =>
          tenantApi(`/api/tenant/slides/${s.id}`, {
            method: "PATCH",
            body: JSON.stringify({ position: pos }),
          })
        )
      );
      patchWorkspace((prev) => ({ ...prev, [listKey]: reordered }));
      showToast("Slide order updated");
    } catch {
      // Handled
    } finally {
      setBusyId(null);
    }
  }

  async function executeDelete() {
    if (!confirmDelete) return;
    const slide = confirmDelete;
    setBusyId(slide.id);
    try {
      await tenantApi(`/api/tenant/slides/${slide.id}`, { method: "DELETE" });
      patchWorkspace((prev) => ({
        ...prev,
        [listKey]: prev[listKey].filter((s) => s.id !== slide.id),
      }));
      if (slide.imageUrl) await deleteMediaByUrl(slide.imageUrl);
      setConfirmDelete(null);
      showToast("Slide deleted");
    } catch {
      // Handled
    } finally {
      setBusyId(null);
    }
  }

  async function handleIntervalChange(sec: number) {
    try {
      await tenantApi("/api/tenant/settings", {
        method: "PATCH",
        body: JSON.stringify({ slideshowIntervalSec: sec }),
      });
      patchWorkspace((prev) => ({ ...prev, slideshowIntervalSec: sec }));
      showToast("Slide speed saved");
    } catch {
      // Handled
    }
  }

  return (
    <div>
      <SectionHeader
        title="Opening Slideshow"
        subtitle="Drag slides to reorder. Upload up to 5 desktop and 5 mobile banners."
        action={
          <AdminButton disabled={slides.length >= 5} onClick={openNew}>
            + Add slide ({slides.length}/5)
          </AdminButton>
        }
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-0.5">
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
                "cursor-pointer rounded-[6px] px-3 py-1.5 text-[12.5px] font-medium transition-colors",
                mode === tab.id
                  ? "bg-[var(--adm-accent-soft)] font-semibold text-[var(--adm-accent-ink)]"
                  : "text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-[12.5px] text-[var(--adm-muted)]">
          <span>Auto-slide every</span>
          <select
            value={workspace.slideshowIntervalSec}
            onChange={(e) => void handleIntervalChange(Number(e.target.value))}
            className="h-8 rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2 text-[12.5px] font-semibold tabular-nums text-[var(--adm-text)]"
          >
            {[3, 4, 5, 7, 10].map((sec) => (
              <option key={sec} value={sec}>
                {sec}s
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="mb-3 text-[12px] text-[var(--adm-muted)]">
        Recommended for {mode}:{" "}
        <strong className="text-[var(--adm-text)]">{recommendedSize}</strong> · JPEG, PNG, or WebP (max 5 MB)
      </p>

      {slides.length === 0 ? (
        <EmptyState
          title={`No ${mode} slides yet`}
          description={`Add up to 5 banners to greet visitors on ${mode} screens.`}
          action={<AdminButton onClick={openNew}>+ Add {mode} slide</AdminButton>}
        />
      ) : (
        <AdminCard className="overflow-hidden">
          <ul className="divide-y divide-[var(--adm-border-subtle)]">
            {slides.map((slide, idx) => {
              const isDropTarget =
                overIdx === idx && dragIdx !== null && dragIdx !== idx;
              return (
                <li
                  key={slide.id}
                  draggable={busyId === null}
                  onDragStart={(e) => {
                    setDragIdx(idx);
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onDragOver={(e) => {
                    if (dragIdx === null) return;
                    e.preventDefault();
                    if (overIdx !== idx) setOverIdx(idx);
                  }}
                  onDragLeave={() => {
                    if (overIdx === idx) setOverIdx(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragIdx !== null) void reorderSlides(dragIdx, idx);
                    setDragIdx(null);
                    setOverIdx(null);
                  }}
                  onDragEnd={() => {
                    setDragIdx(null);
                    setOverIdx(null);
                  }}
                  className={cn(
                    "flex flex-col gap-3 p-4 transition-colors sm:flex-row sm:items-center",
                    dragIdx === idx && "opacity-45",
                    isDropTarget
                      ? "bg-[var(--adm-accent-soft)] outline-1 outline-dashed outline-[var(--adm-accent)]"
                      : "hover:bg-[var(--adm-surface-hover)]"
                  )}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="inline-flex w-5 shrink-0 cursor-grab select-none justify-center text-[15px] text-[var(--adm-muted)] active:cursor-grabbing"
                    >
                      ⋮⋮
                    </span>

                    <div
                      className="relative flex h-[64px] w-[112px] shrink-0 flex-col justify-end overflow-hidden rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-cover bg-center p-2 text-white"
                      style={{
                        background: slide.imageUrl
                          ? `linear-gradient(to top, rgba(0,0,0,0.68), rgba(0,0,0,0.12)), url(${slide.imageUrl}) center/cover`
                          : slide.gradient || DEFAULT_GRADIENTS[0],
                      }}
                    >
                      <p className="truncate text-[10px] font-semibold">{slide.eyebrow}</p>
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-semibold text-[var(--adm-text)]">
                        {slide.title}
                      </p>
                      <p className="truncate text-[12px] text-[var(--adm-muted)]">
                        Slide {idx + 1} · CTA: “{slide.ctaLabel}”
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <AdminSwitch
                      checked={slide.enabled}
                      disabled={busyId === slide.id}
                      onChange={() => void handleToggle(slide)}
                      label={`Toggle slide ${idx + 1}`}
                    />
                    <label className="inline-flex h-8 cursor-pointer items-center rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-2.5 text-[12px] font-medium text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)]">
                      {busyId === slide.id ? "Uploading…" : "Image"}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        disabled={busyId === slide.id}
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0] ?? null;
                          e.target.value = "";
                          void handleQuickReplaceImage(slide, file);
                        }}
                      />
                    </label>
                    <AdminButton
                      variant="secondary"
                      size="sm"
                      onClick={() => openEdit(slide)}
                    >
                      Edit
                    </AdminButton>
                    <AdminButton
                      variant="ghost"
                      size="sm"
                      disabled={busyId === slide.id}
                      className="text-[var(--adm-danger-text)]"
                      onClick={() => setConfirmDelete(slide)}
                    >
                      Delete
                    </AdminButton>
                  </div>
                </li>
              );
            })}
          </ul>
        </AdminCard>
      )}

      {editing && (
        <AdminDrawer
          title={editing === "new" ? `Add ${mode} slide` : "Edit slide"}
          subtitle={`Recommended banner size: ${recommendedSize}`}
          onClose={() => void closeDrawerCleanup()}
          footer={
            <>
              <AdminButton
                variant="secondary"
                disabled={saving}
                onClick={() => void closeDrawerCleanup()}
              >
                Cancel
              </AdminButton>
              <AdminButton
                type="submit"
                form="slide-form"
                disabled={saving || uploading}
              >
                {saving ? "Saving…" : "Save slide"}
              </AdminButton>
            </>
          }
        >
          <form
            id="slide-form"
            onSubmit={(e) => void handleSave(e)}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <label htmlFor="sl-eyebrow" className={labelCls}>
                Eyebrow label
              </label>
              <input
                id="sl-eyebrow"
                maxLength={80}
                value={eyebrow}
                onChange={(e) => setEyebrow(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="sl-title" className={labelCls}>
                Headline
              </label>
              <input
                id="sl-title"
                required
                maxLength={140}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="sl-sub" className={labelCls}>
                Subtitle (optional)
              </label>
              <textarea
                id="sl-sub"
                rows={2}
                maxLength={300}
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                className={textareaCls}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="sl-cta" className={labelCls}>
                Button label
              </label>
              <input
                id="sl-cta"
                maxLength={60}
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className={labelCls}>Banner image (optional)</span>
              {imageUrl ? (
                <div className="overflow-hidden rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)]">
                  <img
                    src={imageUrl}
                    alt="Slide preview"
                    className="h-36 w-full object-cover"
                  />
                  <div className="flex items-center justify-end gap-2 bg-[var(--adm-bg)] px-3 py-2">
                    <AdminButton
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={uploading}
                      onClick={() => fileRef.current?.click()}
                    >
                      {uploading ? "Uploading…" : "Replace"}
                    </AdminButton>
                    <AdminButton
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-[var(--adm-danger-text)]"
                      onClick={() => setImageUrl(null)}
                    >
                      Remove
                    </AdminButton>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="flex h-20 cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] border border-dashed border-[var(--adm-border)] bg-[var(--adm-bg)] text-[12.5px] font-medium text-[var(--adm-muted)] hover:border-[var(--adm-accent)] disabled:opacity-50"
                >
                  {uploading ? "Uploading banner…" : "+ Upload banner image"}
                </button>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  e.target.value = "";
                  void handleDrawerUpload(file);
                }}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className={labelCls}>Fallback background</span>
              <div className="flex flex-wrap gap-2">
                {DEFAULT_GRADIENTS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-label="Select fallback gradient"
                    onClick={() => setGradient(g)}
                    className={cn(
                      "h-8 w-12 cursor-pointer rounded-[var(--adm-radius-sm)] border-2",
                      gradient === g
                        ? "border-[var(--adm-accent)]"
                        : "border-transparent"
                    )}
                    style={{ background: g }}
                  />
                ))}
              </div>
            </div>
          </form>
        </AdminDrawer>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete slide?"
        description={`"${confirmDelete?.title ?? ""}" will be removed from your opening slideshow.`}
        confirmLabel="Delete slide"
        busy={busyId === confirmDelete?.id}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => void executeDelete()}
      />
    </div>
  );
}

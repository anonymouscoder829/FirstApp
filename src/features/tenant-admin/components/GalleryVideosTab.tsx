"use client";

import { FormEvent, useState } from "react";
import { cn } from "@/lib/cn";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { extractYouTubeId, getYouTubeThumbnailUrl } from "../lib/youtube";
import type { TenantGalleryPhoto, TenantVideoItem } from "../types";
import {
  AdminButton,
  AdminCard,
  ConfirmDialog,
  EmptyState,
  SectionHeader,
  inputCls,
  labelCls,
} from "./ui";

export function GalleryVideosTab() {
  const {
    workspace,
    tenantApi,
    uploadMedia,
    deleteMediaByUrl,
    patchWorkspace,
    showToast,
  } = useTenantAdmin();

  const [subTab, setSubTab] = useState<"photos" | "videos">("photos");
  const [photoTitle, setPhotoTitle] = useState("");
  const [photoCategory, setPhotoCategory] = useState("Featured");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoError, setVideoError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [savingVideo, setSavingVideo] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<
    | { kind: "photo"; item: TenantGalleryPhoto }
    | { kind: "video"; item: TenantVideoItem }
    | null
  >(null);

  if (!workspace) return null;

  async function handlePhotoUpload(file: File | null) {
    if (!file) return;
    setUploading(true);
    const uploaded = await uploadMedia("gallery", file);
    if (!uploaded) {
      setUploading(false);
      return;
    }

    try {
      const created = await tenantApi<TenantGalleryPhoto & { kind: "photo" }>(
        "/api/tenant/gallery",
        {
          method: "POST",
          body: JSON.stringify({
            kind: "photo",
            title: photoTitle.trim() || file.name.replace(/\.[^.]+$/, ""),
            category: photoCategory.trim() || "Featured",
            mediaUrl: uploaded.publicUrl,
            tint: "linear-gradient(135deg, #64748b, #1e293b)",
            position: workspace!.photos.length,
            enabled: true,
          }),
        }
      );
      patchWorkspace((prev) => ({
        ...prev,
        photos: [
          {
            id: created.id,
            title: created.title,
            category: created.category,
            tint: created.tint,
            imageUrl: created.imageUrl,
          },
          ...prev.photos,
        ],
      }));
      setPhotoTitle("");
      showToast("Photo added to gallery");
    } catch {
      await deleteMediaByUrl(uploaded.publicUrl);
    } finally {
      setUploading(false);
    }
  }

  async function handleAddVideo(e: FormEvent) {
    e.preventDefault();
    if (!videoTitle.trim() || !videoUrl.trim()) return;
    const ytId = extractYouTubeId(videoUrl.trim());
    if (!ytId) {
      setVideoError("Please enter a valid YouTube link (youtube.com/watch?v=... or youtu.be/...).");
      return;
    }

    setVideoError(null);
    setSavingVideo(true);
    try {
      const normalizedUrl = `https://www.youtube.com/watch?v=${ytId}`;
      const created = await tenantApi<TenantVideoItem & { kind: "video" }>(
        "/api/tenant/gallery",
        {
          method: "POST",
          body: JSON.stringify({
            kind: "video",
            title: videoTitle.trim(),
            category: "Videos",
            mediaUrl: normalizedUrl,
            position: workspace!.videos.length,
            enabled: true,
          }),
        }
      );
      patchWorkspace((prev) => ({
        ...prev,
        videos: [
          { id: created.id, title: created.title, url: created.url },
          ...prev.videos,
        ],
      }));
      setVideoTitle("");
      setVideoUrl("");
      showToast("YouTube video added");
    } catch {
      // Handled
    } finally {
      setSavingVideo(false);
    }
  }

  async function executeDelete() {
    if (!confirmTarget) return;
    const id = confirmTarget.item.id;
    setBusyId(id);
    try {
      await tenantApi(`/api/tenant/gallery/${id}`, { method: "DELETE" });
      if (confirmTarget.kind === "photo") {
        patchWorkspace((prev) => ({
          ...prev,
          photos: prev.photos.filter((p) => p.id !== id),
        }));
        if (confirmTarget.item.imageUrl) {
          await deleteMediaByUrl(confirmTarget.item.imageUrl);
        }
        showToast("Photo removed");
      } else {
        patchWorkspace((prev) => ({
          ...prev,
          videos: prev.videos.filter((v) => v.id !== id),
        }));
        showToast("Video removed");
      }
      setConfirmTarget(null);
    } catch {
      // Handled
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <SectionHeader
        title="Photos & Videos"
        subtitle="Upload gallery photos (JPEG, PNG, WebP, max 5 MB) and link YouTube clips."
      />

      <div className="mb-4 inline-flex rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-0.5">
        {(
          [
            { id: "photos", label: `Photos (${workspace.photos.length})` },
            { id: "videos", label: `YouTube Videos (${workspace.videos.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id)}
            className={cn(
              "cursor-pointer rounded-[6px] px-3.5 py-1.5 text-[12.5px] font-medium transition-colors",
              subTab === tab.id
                ? "bg-[var(--adm-accent-soft)] font-semibold text-[var(--adm-accent-ink)]"
                : "text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === "photos" ? (
        <div className="flex flex-col gap-4">
          <AdminCard className="flex flex-wrap items-end gap-3 p-4">
            <div className="min-w-[180px] flex-1">
              <label htmlFor="ph-title" className={labelCls}>
                Caption (optional)
              </label>
              <input
                id="ph-title"
                maxLength={140}
                placeholder="e.g. Morning studio setup"
                value={photoTitle}
                onChange={(e) => setPhotoTitle(e.target.value)}
                className={`${inputCls} mt-1`}
              />
            </div>
            <div className="w-[150px]">
              <label htmlFor="ph-cat" className={labelCls}>
                Album
              </label>
              <input
                id="ph-cat"
                maxLength={80}
                value={photoCategory}
                onChange={(e) => setPhotoCategory(e.target.value)}
                className={`${inputCls} mt-1`}
              />
            </div>
            <label
              className={cn(
                "inline-flex h-9 cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] bg-[var(--adm-accent)] px-3.5 text-[13px] font-semibold text-[var(--adm-accent-text)] hover:brightness-95",
                uploading && "cursor-not-allowed opacity-50"
              )}
            >
              {uploading ? "Uploading…" : "+ Upload photo"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                disabled={uploading}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  e.target.value = "";
                  void handlePhotoUpload(file);
                }}
              />
            </label>
          </AdminCard>

          {workspace.photos.length === 0 ? (
            <EmptyState
              title="No photos uploaded yet"
              description="Upload photos of your space, work or products to showcase on your live website."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {workspace.photos.map((photo) => (
                <AdminCard key={photo.id} className="group overflow-hidden">
                  <div
                    className="h-[156px] w-full bg-cover bg-center"
                    style={{
                      background: photo.imageUrl
                        ? `url(${photo.imageUrl}) center/cover`
                        : photo.tint,
                    }}
                  />
                  <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-[var(--adm-text)]">
                        {photo.title}
                      </p>
                      <p className="text-[11.5px] text-[var(--adm-muted)]">
                        {photo.category}
                      </p>
                    </div>
                    <AdminButton
                      variant="ghost"
                      size="sm"
                      disabled={busyId === photo.id}
                      className="text-[var(--adm-danger-text)]"
                      onClick={() => setConfirmTarget({ kind: "photo", item: photo })}
                    >
                      Delete
                    </AdminButton>
                  </div>
                </AdminCard>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <AdminCard className="p-4">
            <form
              onSubmit={(e) => void handleAddVideo(e)}
              className="flex flex-wrap items-end gap-3"
            >
              <div className="min-w-[180px] flex-1">
                <label htmlFor="vid-title" className={labelCls}>
                  Video title
                </label>
                <input
                  id="vid-title"
                  required
                  maxLength={140}
                  placeholder="e.g. Behind the scenes tour"
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  className={`${inputCls} mt-1`}
                />
              </div>
              <div className="min-w-[220px] flex-[1.3]">
                <label htmlFor="vid-url" className={labelCls}>
                  YouTube link
                </label>
                <input
                  id="vid-url"
                  required
                  placeholder="https://youtube.com/watch?v=..."
                  value={videoUrl}
                  onChange={(e) => {
                    setVideoUrl(e.target.value);
                    if (videoError) setVideoError(null);
                  }}
                  className={`${inputCls} mt-1`}
                />
              </div>
              <AdminButton type="submit" disabled={savingVideo}>
                {savingVideo ? "Adding…" : "+ Add video"}
              </AdminButton>
            </form>
            {videoError && (
              <p className="mt-2 text-[12px] text-[var(--adm-danger-text)]">
                {videoError}
              </p>
            )}
          </AdminCard>

          {workspace.videos.length === 0 ? (
            <EmptyState
              title="No YouTube videos added yet"
              description="Paste any YouTube watch, Shorts, or share link above to embed it cleanly."
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {workspace.videos.map((vid) => {
                const thumb = getYouTubeThumbnailUrl(vid.url);
                return (
                  <AdminCard key={vid.id} className="overflow-hidden">
                    <div
                      className="flex h-[156px] items-center justify-center bg-[var(--adm-surface-alt)] bg-cover bg-center"
                      style={thumb ? { backgroundImage: `url(${thumb})` } : undefined}
                    >
                      {!thumb && (
                        <span className="text-[12px] text-[var(--adm-muted)]">
                          YouTube preview
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 px-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-[13.5px] font-semibold text-[var(--adm-text)]">
                          {vid.title}
                        </p>
                        <a
                          href={vid.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[12px] text-[var(--adm-accent-ink)] hover:underline"
                        >
                          Watch on YouTube ↗
                        </a>
                      </div>
                      <AdminButton
                        variant="ghost"
                        size="sm"
                        disabled={busyId === vid.id}
                        className="text-[var(--adm-danger-text)]"
                        onClick={() => setConfirmTarget({ kind: "video", item: vid })}
                      >
                        Delete
                      </AdminButton>
                    </div>
                  </AdminCard>
                );
              })}
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={confirmTarget?.kind === "video" ? "Remove video?" : "Delete photo?"}
        description={`"${confirmTarget?.item.title ?? ""}" will be removed from your gallery.`}
        confirmLabel="Delete"
        busy={busyId === confirmTarget?.item.id}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => void executeDelete()}
      />
    </div>
  );
}

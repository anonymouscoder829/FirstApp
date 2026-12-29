"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { getYouTubeThumbnailUrl } from "../lib/youtube";
import {
  AdminButton,
  AdminCard,
  SectionHeader,
  inputCls,
  labelCls,
} from "./ui";

export function GalleryVideosTab() {
  const { workspace, updateWorkspace } = useTenantAdmin();
  const [subTab, setSubTab] = useState<"photos" | "videos">("photos");
  const [photoTitle, setPhotoTitle] = useState("");
  const [photoCategory, setPhotoCategory] = useState("Featured");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const blobUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = blobUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  if (!workspace) return null;

  function handlePhotoUpload(file: File | null) {
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    blobUrlsRef.current.push(previewUrl);
    updateWorkspace(
      (prev) => ({
        ...prev,
        photos: [
          {
            id: `ph-${Date.now()}`,
            title: photoTitle.trim() || file.name.replace(/\.[^.]+$/, ""),
            category: photoCategory.trim() || "Featured",
            tint: "linear-gradient(135deg, #64748b, #1e293b)",
            imageUrl: previewUrl,
          },
          ...prev.photos,
        ],
      }),
      "Photo added to gallery"
    );
    setPhotoTitle("");
  }

  function handleAddVideo(e: FormEvent) {
    e.preventDefault();
    if (!videoTitle.trim() || !videoUrl.trim()) return;
    updateWorkspace(
      (prev) => ({
        ...prev,
        videos: [
          {
            id: `vid-${Date.now()}`,
            title: videoTitle.trim(),
            url: videoUrl.trim(),
          },
          ...prev.videos,
        ],
      }),
      "YouTube video added"
    );
    setVideoTitle("");
    setVideoUrl("");
  }

  return (
    <div>
      <SectionHeader
        title="Photos & Videos"
        subtitle="Show off your best work, space and short behind-the-scenes YouTube clips."
      />

      <div className="mb-5 inline-flex rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface)] p-1">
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
              "cursor-pointer rounded-[var(--adm-radius-sm)] px-4 py-1.5 text-[12.5px] font-semibold transition-colors",
              subTab === tab.id
                ? "bg-[var(--adm-accent)] text-[var(--adm-accent-text)]"
                : "text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === "photos" ? (
        <div className="flex flex-col gap-5">
          <AdminCard className="flex flex-wrap items-end gap-3 p-4">
            <div className="min-w-[180px] flex-1">
              <label htmlFor="ph-title" className={labelCls}>
                Caption (optional)
              </label>
              <input
                id="ph-title"
                placeholder="e.g. Fresh chocolate cake"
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
                value={photoCategory}
                onChange={(e) => setPhotoCategory(e.target.value)}
                className={`${inputCls} mt-1`}
              />
            </div>
            <label className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] bg-[var(--adm-accent)] px-4 text-[13px] font-semibold text-[var(--adm-accent-text)] hover:opacity-90">
              + Upload photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhotoUpload(e.target.files?.[0] ?? null)}
              />
            </label>
          </AdminCard>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {workspace.photos.map((photo) => (
              <AdminCard key={photo.id} className="overflow-hidden">
                <div
                  className="h-[170px] w-full bg-cover bg-center"
                  style={{
                    background: photo.imageUrl
                      ? `url(${photo.imageUrl}) center/cover`
                      : photo.tint,
                  }}
                />
                <div className="flex items-center justify-between gap-2 p-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold text-[var(--adm-text)]">
                      {photo.title}
                    </p>
                    <p className="text-[11.5px] text-[var(--adm-muted)]">
                      {photo.category}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateWorkspace(
                        (prev) => ({
                          ...prev,
                          photos: prev.photos.filter((p) => p.id !== photo.id),
                        }),
                        "Photo removed"
                      )
                    }
                    className="cursor-pointer rounded px-2 py-1 text-[12px] font-medium text-[var(--adm-danger-text)] hover:bg-[var(--adm-danger-bg)]"
                  >
                    Delete
                  </button>
                </div>
              </AdminCard>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <AdminCard className="p-4">
            <form
              onSubmit={handleAddVideo}
              className="flex flex-wrap items-end gap-3"
            >
              <div className="min-w-[180px] flex-1">
                <label htmlFor="vid-title" className={labelCls}>
                  Video title
                </label>
                <input
                  id="vid-title"
                  required
                  placeholder="e.g. Morning kitchen tour"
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
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className={`${inputCls} mt-1`}
                />
              </div>
              <AdminButton type="submit">+ Add video</AdminButton>
            </form>
          </AdminCard>

          {workspace.videos.length === 0 ? (
            <AdminCard className="p-8 text-center text-[13.5px] text-[var(--adm-muted)]">
              No YouTube videos added yet. Paste any YouTube link above.
            </AdminCard>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {workspace.videos.map((vid) => {
                const thumb = getYouTubeThumbnailUrl(vid.url);
                return (
                  <AdminCard key={vid.id} className="overflow-hidden">
                    <div
                      className="flex h-[170px] items-center justify-center bg-[var(--adm-surface-alt)] bg-cover bg-center"
                      style={
                        thumb
                          ? { backgroundImage: `url(${thumb})` }
                          : undefined
                      }
                    >
                      {!thumb && (
                        <span className="text-[12.5px] text-[var(--adm-muted)]">
                          YouTube preview
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 p-4">
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-[var(--adm-text)]">
                          {vid.title}
                        </p>
                        <a
                          href={vid.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[12px] text-[var(--adm-accent)] hover:underline"
                        >
                          Watch on YouTube ↗
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateWorkspace(
                            (prev) => ({
                              ...prev,
                              videos: prev.videos.filter((v) => v.id !== vid.id),
                            }),
                            "Video deleted"
                          )
                        }
                        className="cursor-pointer rounded px-2 py-1 text-[12px] font-medium text-[var(--adm-danger-text)] hover:bg-[var(--adm-danger-bg)]"
                      >
                        Delete
                      </button>
                    </div>
                  </AdminCard>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { businessLabels } from "../lib/labels";
import {
  buildWhatsAppCaption,
  renderWhatsAppBannerPng,
} from "../lib/whatsapp-banner";
import type { TenantHighlightItem } from "../types";
import {
  AdminButton,
  AdminCard,
  AdminDrawer,
  AdminSwitch,
  ConfirmDialog,
  EmptyState,
  SectionHeader,
  StatusPill,
  inputCls,
  labelCls,
  textareaCls,
} from "./ui";

export function HighlightsTab() {
  const {
    workspace,
    template,
    liveSiteUrl,
    tenantApi,
    uploadMedia,
    deleteMediaByUrl,
    patchWorkspace,
    showToast,
    hasFeature,
  } = useTenantAdmin();

  const [editing, setEditing] = useState<TenantHighlightItem | "new" | null>(null);
  const [shareItem, setShareItem] = useState<TenantHighlightItem | null>(null);
  const [bannerUrl, setBannerUrl] = useState<string>("");
  const [captionCopied, setCaptionCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<TenantHighlightItem | null>(null);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [priceTag, setPriceTag] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [activeFrom, setActiveFrom] = useState("");
  const [activeTo, setActiveTo] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const uploadedTempRef = useRef<string[]>([]);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const labels = workspace ? businessLabels[workspace.businessType] : null;
  const canShareWhatsApp = hasFeature("whatsapp_share");

  useEffect(() => {
    if (!shareItem || !template || !workspace || !labels) return;
    const url = renderWhatsAppBannerPng({
      template,
      businessName: workspace.businessName,
      subdomain: workspace.subdomain,
      highlight: shareItem,
      eyebrow: labels.highlightsNav,
    });
    setBannerUrl(url);
  }, [shareItem, template, workspace, labels]);

  if (!workspace || !template || !labels) return null;

  function openNew() {
    setTitle("");
    setBody("");
    setPriceTag("");
    setImageUrl(null);
    setActiveFrom(new Date().toISOString().slice(0, 10));
    setActiveTo(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
    setFormError(null);
    uploadedTempRef.current = [];
    setEditing("new");
  }

  function openEdit(item: TenantHighlightItem) {
    setTitle(item.title);
    setBody(item.body);
    setPriceTag(item.priceTag ?? "");
    setImageUrl(item.imageUrl ?? null);
    setActiveFrom(item.activeFrom);
    setActiveTo(item.activeTo);
    setFormError(null);
    uploadedTempRef.current = [];
    setEditing(item);
  }

  async function closeDrawerCleanup() {
    const tempUrls = uploadedTempRef.current;
    uploadedTempRef.current = [];
    setEditing(null);
    for (const url of tempUrls) await deleteMediaByUrl(url);
  }

  async function handleFileSelect(file: File | null) {
    if (!file) return;
    setUploading(true);
    setFormError(null);
    const uploaded = await uploadMedia("highlights", file);
    setUploading(false);
    if (!uploaded) return;
    uploadedTempRef.current.push(uploaded.publicUrl);
    setImageUrl(uploaded.publicUrl);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    if (activeTo < activeFrom) {
      setFormError("End date must be on or after the start date.");
      return;
    }

    setSaving(true);
    setFormError(null);
    const previousSavedUrl =
      editing && editing !== "new" ? editing.imageUrl ?? null : null;

    try {
      const payload = {
        title: title.trim(),
        body: body.trim(),
        priceTag: priceTag.trim() || null,
        imageUrl: imageUrl || null,
        activeFrom,
        activeTo,
      };

      if (editing === "new") {
        const created = await tenantApi<TenantHighlightItem>(
          "/api/tenant/highlights",
          {
            method: "POST",
            body: JSON.stringify({ ...payload, enabled: true, position: 0 }),
          }
        );
        patchWorkspace((prev) => ({
          ...prev,
          highlights: [created, ...prev.highlights],
        }));
        showToast(`Posted new ${labels!.highlightSingular}`);
      } else if (editing) {
        const updated = await tenantApi<TenantHighlightItem>(
          `/api/tenant/highlights/${editing.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
        patchWorkspace((prev) => ({
          ...prev,
          highlights: prev.highlights.map((h) => (h.id === editing.id ? updated : h)),
        }));
        showToast("Changes saved");
      }

      const tempsToClean = uploadedTempRef.current.filter((u) => u !== imageUrl);
      uploadedTempRef.current = [];
      setEditing(null);
      for (const u of tempsToClean) await deleteMediaByUrl(u);
      if (previousSavedUrl && previousSavedUrl !== imageUrl) {
        await deleteMediaByUrl(previousSavedUrl);
      }
    } catch {
      // Handled by tenantApi
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(item: TenantHighlightItem) {
    setBusyId(item.id);
    try {
      const updated = await tenantApi<TenantHighlightItem>(
        `/api/tenant/highlights/${item.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ enabled: !item.enabled }),
        }
      );
      patchWorkspace((prev) => ({
        ...prev,
        highlights: prev.highlights.map((h) => (h.id === item.id ? updated : h)),
      }));
      showToast(updated.enabled ? "Visible on site" : "Hidden from site");
    } catch {
      // Handled
    } finally {
      setBusyId(null);
    }
  }

  async function executeDelete() {
    if (!confirmDelete) return;
    const item = confirmDelete;
    setBusyId(item.id);
    try {
      await tenantApi(`/api/tenant/highlights/${item.id}`, { method: "DELETE" });
      patchWorkspace((prev) => ({
        ...prev,
        highlights: prev.highlights.filter((h) => h.id !== item.id),
      }));
      if (item.imageUrl) await deleteMediaByUrl(item.imageUrl);
      setConfirmDelete(null);
      showToast(`Removed ${labels!.highlightSingular}`);
    } catch {
      // Handled
    } finally {
      setBusyId(null);
    }
  }

  async function handleCopyCaption(item: TenantHighlightItem) {
    const caption = buildWhatsAppCaption({
      businessName: workspace!.businessName,
      subdomain: workspace!.subdomain,
      siteUrl: liveSiteUrl,
      highlight: item,
    });
    try {
      await navigator.clipboard.writeText(caption);
      setCaptionCopied(true);
      showToast("WhatsApp caption copied");
      window.setTimeout(() => setCaptionCopied(false), 1800);
    } catch {
      showToast("Could not copy automatically");
    }
  }

  function handleDownloadBanner() {
    if (!bannerUrl || !shareItem) return;
    const a = document.createElement("a");
    a.download = `${shareItem.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-status.png`;
    a.href = bannerUrl;
    a.click();
    showToast("Status banner PNG downloaded");
  }

  return (
    <div>
      <SectionHeader
        title={labels.highlightsTitle}
        subtitle={labels.highlightsSubtitle}
        action={
          <AdminButton onClick={openNew}>+ {labels.addHighlightLabel}</AdminButton>
        }
      />

      {workspace.highlights.length === 0 ? (
        <EmptyState
          title={`No ${labels.highlightsNav.toLowerCase()} posted yet`}
          description={`Post your first ${labels.highlightSingular} so regulars keep coming back and share it on WhatsApp status.`}
          action={
            <AdminButton onClick={openNew}>
              + {labels.addHighlightLabel}
            </AdminButton>
          }
        />
      ) : (
        <AdminCard className="overflow-hidden">
          <ul className="divide-y divide-[var(--adm-border-subtle)]">
            {workspace.highlights.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--adm-surface-hover)] sm:flex-row sm:items-center sm:px-5"
              >
                {/* Thumbnail or accent square */}
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-14 w-20 shrink-0 rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] object-cover"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="hidden h-14 w-20 shrink-0 items-center justify-center rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] text-[11px] font-semibold text-[var(--adm-muted)] sm:flex"
                  >
                    TEXT
                  </div>
                )}

                {/* Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate text-[14px] font-semibold text-[var(--adm-text)]">
                      {item.title}
                    </p>
                    <StatusPill tone={item.enabled ? "ok" : "neutral"}>
                      {item.enabled ? "Live" : "Hidden"}
                    </StatusPill>
                    {item.priceTag && (
                      <span className="text-[12.5px] font-semibold tabular-nums text-[var(--adm-accent-ink)]">
                        {item.priceTag}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[12.5px] text-[var(--adm-muted)]">
                    {item.body}
                  </p>
                  <p className="mt-0.5 text-[11.5px] tabular-nums text-[var(--adm-muted)]">
                    {item.activeFrom} → {item.activeTo}
                  </p>
                </div>

                {/* Controls */}
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <AdminSwitch
                    checked={item.enabled}
                    disabled={busyId === item.id}
                    onChange={() => void handleToggle(item)}
                    label={`Toggle ${item.title}`}
                  />
                  {canShareWhatsApp && (
                    <AdminButton
                      variant="secondary"
                      size="sm"
                      onClick={() => setShareItem(item)}
                    >
                      WhatsApp
                    </AdminButton>
                  )}
                  <AdminButton
                    variant="secondary"
                    size="sm"
                    onClick={() => openEdit(item)}
                  >
                    Edit
                  </AdminButton>
                  <AdminButton
                    variant="ghost"
                    size="sm"
                    disabled={busyId === item.id}
                    className="text-[var(--adm-danger-text)]"
                    onClick={() => setConfirmDelete(item)}
                  >
                    Delete
                  </AdminButton>
                </div>
              </li>
            ))}
          </ul>
        </AdminCard>
      )}

      {/* Add / Edit Drawer */}
      {editing && (
        <AdminDrawer
          title={
            editing === "new"
              ? labels.addHighlightLabel
              : `Edit ${labels.highlightSingular}`
          }
          subtitle="Updates appear immediately on your live website."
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
                form="highlight-form"
                disabled={saving || uploading}
              >
                {saving ? "Saving…" : "Save"}
              </AdminButton>
            </>
          }
        >
          <form
            id="highlight-form"
            onSubmit={(e) => void handleSave(e)}
            className="flex flex-col gap-4"
          >
            {formError && (
              <div className="rounded-[var(--adm-radius-sm)] border border-[var(--adm-danger-text)]/30 bg-[var(--adm-danger-bg)] px-3 py-2 text-[12.5px] text-[var(--adm-danger-text)]">
                {formError}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="hl-title" className={labelCls}>
                Headline
              </label>
              <input
                id="hl-title"
                required
                maxLength={120}
                placeholder="e.g. Fresh Warm Butter Buns"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="hl-body" className={labelCls}>
                Short message
              </label>
              <textarea
                id="hl-body"
                required
                maxLength={1000}
                rows={3}
                placeholder="What makes today's update special?"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className={textareaCls}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className={labelCls}>
                Photo{" "}
                <span className="font-normal text-[var(--adm-muted)]">
                  (optional · JPEG, PNG, WebP, max 5 MB)
                </span>
              </span>
              {imageUrl ? (
                <div className="overflow-hidden rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)]">
                  <img
                    src={imageUrl}
                    alt="Highlight preview"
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
                  className="flex h-20 cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] border border-dashed border-[var(--adm-border)] bg-[var(--adm-bg)] text-[12.5px] font-medium text-[var(--adm-muted)] hover:border-[var(--adm-accent)] hover:text-[var(--adm-text)] disabled:opacity-50"
                >
                  {uploading ? "Uploading photo…" : "+ Upload photo"}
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
                  void handleFileSelect(file);
                }}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="hl-price" className={labelCls}>
                Price / offer tag{" "}
                <span className="font-normal text-[var(--adm-muted)]">
                  (optional)
                </span>
              </label>
              <input
                id="hl-price"
                maxLength={60}
                placeholder="e.g. ₹140 / pack of 4"
                value={priceTag}
                onChange={(e) => setPriceTag(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="hl-from" className={labelCls}>
                  Show from
                </label>
                <input
                  id="hl-from"
                  type="date"
                  required
                  value={activeFrom}
                  onChange={(e) => setActiveFrom(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="hl-to" className={labelCls}>
                  Show until
                </label>
                <input
                  id="hl-to"
                  type="date"
                  required
                  value={activeTo}
                  onChange={(e) => setActiveTo(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>
          </form>
        </AdminDrawer>
      )}

      {/* WhatsApp Status Banner Share Drawer */}
      {shareItem && (
        <AdminDrawer
          title="Share to WhatsApp"
          subtitle="Styled automatically in your brand colours."
          onClose={() => {
            setShareItem(null);
            setCaptionCopied(false);
          }}
          footer={
            <>
              <AdminButton
                variant="secondary"
                onClick={() => void handleCopyCaption(shareItem)}
              >
                {captionCopied ? "Caption copied!" : "Copy caption"}
              </AdminButton>
              <AdminButton onClick={handleDownloadBanner}>
                Download PNG
              </AdminButton>
            </>
          }
        >
          <div className="flex flex-col items-center gap-4">
            {bannerUrl ? (
              <img
                src={bannerUrl}
                alt={`WhatsApp status banner for ${shareItem.title}`}
                className="w-full max-w-[250px] rounded-xl border border-[var(--adm-border)] shadow-[var(--adm-shadow)]"
              />
            ) : (
              <div className="flex h-[320px] w-[180px] items-center justify-center rounded-xl border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] text-[12px] text-[var(--adm-muted)]">
                Rendering preview…
              </div>
            )}

            <div className="w-full">
              <p className="mb-1.5 text-[12px] font-medium text-[var(--adm-muted)]">
                Ready caption
              </p>
              <pre className="whitespace-pre-wrap rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-bg)] p-3 font-sans text-[12.5px] leading-relaxed text-[var(--adm-text)]">
                {buildWhatsAppCaption({
                  businessName: workspace.businessName,
                  subdomain: workspace.subdomain,
                  siteUrl: liveSiteUrl,
                  highlight: shareItem,
                })}
              </pre>
            </div>
          </div>
        </AdminDrawer>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title={`Delete ${labels.highlightSingular}?`}
        description={`"${confirmDelete?.title ?? ""}" will be removed from your live website.`}
        confirmLabel="Delete"
        busy={busyId === confirmDelete?.id}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => void executeDelete()}
      />
    </div>
  );
}

"use client";

import { FormEvent, useEffect, useState } from "react";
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
  SectionHeader,
  inputCls,
  labelCls,
  textareaCls,
} from "./ui";

export function HighlightsTab() {
  const { workspace, template, updateWorkspace, showToast, hasFeature } =
    useTenantAdmin();
  const [editing, setEditing] = useState<TenantHighlightItem | "new" | null>(
    null
  );
  const [shareItem, setShareItem] = useState<TenantHighlightItem | null>(null);
  const [bannerUrl, setBannerUrl] = useState<string>("");
  const [captionCopied, setCaptionCopied] = useState(false);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [priceTag, setPriceTag] = useState("");
  const [activeFrom, setActiveFrom] = useState("2026-12-29");
  const [activeTo, setActiveTo] = useState("2027-01-05");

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
    setActiveFrom(new Date().toISOString().slice(0, 10));
    setActiveTo(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
    setEditing("new");
  }

  function openEdit(item: TenantHighlightItem) {
    setTitle(item.title);
    setBody(item.body);
    setPriceTag(item.priceTag ?? "");
    setActiveFrom(item.activeFrom);
    setActiveTo(item.activeTo);
    setEditing(item);
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;

    if (editing === "new") {
      const nextItem: TenantHighlightItem = {
        id: `hl-${Date.now()}`,
        title: title.trim(),
        body: body.trim(),
        priceTag: priceTag.trim() || undefined,
        activeFrom,
        activeTo,
        enabled: true,
      };
      updateWorkspace(
        (prev) => ({ ...prev, highlights: [nextItem, ...prev.highlights] }),
        `Posted new ${labels!.highlightSingular}`
      );
    } else if (editing) {
      updateWorkspace(
        (prev) => ({
          ...prev,
          highlights: prev.highlights.map((h) =>
            h.id === editing.id
              ? {
                  ...h,
                  title: title.trim(),
                  body: body.trim(),
                  priceTag: priceTag.trim() || undefined,
                  activeFrom,
                  activeTo,
                }
              : h
          ),
        }),
        "Changes saved"
      );
    }
    setEditing(null);
  }

  function handleToggle(id: string) {
    updateWorkspace(
      (prev) => ({
        ...prev,
        highlights: prev.highlights.map((h) =>
          h.id === id ? { ...h, enabled: !h.enabled } : h
        ),
      }),
      "Visibility updated"
    );
  }

  function handleDelete(id: string) {
    updateWorkspace(
      (prev) => ({
        ...prev,
        highlights: prev.highlights.filter((h) => h.id !== id),
      }),
      `Removed ${labels!.highlightSingular}`
    );
  }

  async function handleCopyCaption(item: TenantHighlightItem) {
    const caption = buildWhatsAppCaption({
      businessName: workspace!.businessName,
      subdomain: workspace!.subdomain,
      highlight: item,
    });
    try {
      await navigator.clipboard.writeText(caption);
      setCaptionCopied(true);
      showToast("WhatsApp caption copied");
      window.setTimeout(() => setCaptionCopied(false), 1800);
    } catch {
      window.prompt("Copy caption:", caption);
    }
  }

  function handleDownloadBanner() {
    if (!bannerUrl || !shareItem) return;
    const a = document.createElement("a");
    a.download = `${shareItem.title.toLowerCase().replace(/\s+/g, "-")}-status.png`;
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
        <AdminCard className="p-10 text-center">
          <p className="text-[14px] text-[var(--adm-muted)]">
            Nothing posted yet. Add your first {labels.highlightSingular} to
            engage customers today.
          </p>
          <AdminButton className="mt-4" onClick={openNew}>
            {labels.addHighlightLabel}
          </AdminButton>
        </AdminCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {workspace.highlights.map((item) => (
            <AdminCard key={item.id} className="flex flex-col p-5">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span
                    className="inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: item.enabled
                        ? "var(--adm-ok-bg)"
                        : "var(--adm-surface-alt)",
                      color: item.enabled
                        ? "var(--adm-ok-text)"
                        : "var(--adm-muted)",
                    }}
                  >
                    {item.enabled ? "Showing on site" : "Hidden"}
                  </span>
                  <h2 className="mt-2 text-[18px] font-bold leading-snug text-[var(--adm-text)] [font-family:var(--adm-heading-font)]">
                    {item.title}
                  </h2>
                </div>

                <AdminSwitch
                  checked={item.enabled}
                  onChange={() => handleToggle(item.id)}
                  label={`Toggle ${item.title}`}
                />
              </div>

              <p className="flex-1 text-[13.5px] leading-[1.6] text-[var(--adm-muted)]">
                {item.body}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                {item.priceTag ? (
                  <span className="font-semibold text-[var(--adm-accent)]">
                    {item.priceTag}
                  </span>
                ) : (
                  <span />
                )}
                <span className="text-[var(--adm-muted)]">
                  {item.activeFrom} → {item.activeTo}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--adm-border)] pt-4">
                <AdminButton
                  size="sm"
                  disabled={!canShareWhatsApp}
                  onClick={() => setShareItem(item)}
                >
                  Share to WhatsApp
                </AdminButton>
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
                  className="ml-auto text-[var(--adm-danger-text)]"
                  onClick={() => handleDelete(item.id)}
                >
                  Delete
                </AdminButton>
              </div>
            </AdminCard>
          ))}
        </div>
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
          onClose={() => setEditing(null)}
          footer={
            <>
              <AdminButton variant="secondary" onClick={() => setEditing(null)}>
                Cancel
              </AdminButton>
              <AdminButton type="submit" form="highlight-form">
                Save
              </AdminButton>
            </>
          }
        >
          <form
            id="highlight-form"
            onSubmit={handleSave}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <label htmlFor="hl-title" className={labelCls}>
                Headline
              </label>
              <input
                id="hl-title"
                required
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
                rows={3}
                placeholder="What makes today's update special?"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className={textareaCls}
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
                  value={activeTo}
                  onChange={(e) => setActiveTo(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>
          </form>
        </AdminDrawer>
      )}

      {/* WhatsApp Status Banner Share Modal */}
      {shareItem && (
        <AdminDrawer
          title="Share to WhatsApp"
          subtitle="Styled automatically in your shop's theme colours."
          onClose={() => {
            setShareItem(null);
            setCaptionCopied(false);
          }}
          footer={
            <>
              <AdminButton
                variant="secondary"
                onClick={() => handleCopyCaption(shareItem)}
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
                className="w-full max-w-[260px] rounded-xl border border-[var(--adm-border)] shadow-[var(--adm-shadow)]"
              />
            ) : (
              <div className="flex h-[320px] w-[180px] items-center justify-center rounded-xl border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] text-[12px] text-[var(--adm-muted)]">
                Rendering preview…
              </div>
            )}

            <div className="w-full">
              <p className="mb-1.5 text-[12px] font-semibold text-[var(--adm-text)]">
                Ready caption
              </p>
              <pre className="whitespace-pre-wrap rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-bg)] p-3 font-sans text-[12.5px] leading-relaxed text-[var(--adm-text)]">
                {buildWhatsAppCaption({
                  businessName: workspace.businessName,
                  subdomain: workspace.subdomain,
                  highlight: shareItem,
                })}
              </pre>
            </div>
          </div>
        </AdminDrawer>
      )}
    </div>
  );
}

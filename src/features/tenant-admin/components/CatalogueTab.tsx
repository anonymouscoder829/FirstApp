"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import { getBusinessTypeManifest } from "@/config/business-types";
import { cn } from "@/lib/cn";
import { useTenantAdmin } from "../context/TenantAdminContext";
import type { TenantCatalogueItem } from "../types";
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

export function CatalogueTab() {
  const {
    workspace,
    tenantApi,
    uploadMedia,
    deleteMediaByUrl,
    patchWorkspace,
    showToast,
  } = useTenantAdmin();

  const [categoryFilter, setCategoryFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<TenantCatalogueItem | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<TenantCatalogueItem | null>(null);

  // Inline quick price editing state
  const [inlinePriceId, setInlinePriceId] = useState<string | null>(null);
  const [inlinePriceVal, setInlinePriceVal] = useState("");

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [badge, setBadge] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [extraField, setExtraField] = useState("");
  const [tagValue, setTagValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const uploadedTempRef = useRef<string[]>([]);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const categories = useMemo(() => {
    if (!workspace) return ["All"];
    return ["All", ...Array.from(new Set(workspace.catalogue.map((i) => i.category)))];
  }, [workspace]);

  const items = useMemo(() => {
    if (!workspace) return [];
    const base =
      categoryFilter === "All"
        ? workspace.catalogue
        : workspace.catalogue.filter((i) => i.category === categoryFilter);
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (i) =>
        i.name.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q)
    );
  }, [workspace, categoryFilter, query]);

  if (!workspace) return null;
  const manifest = getBusinessTypeManifest(workspace.businessType);
  const labels = manifest.adminLabels;
  const catSchema = manifest.catalogueSchema;

  function openNew() {
    setName("");
    setCategory(categories[1] ?? "Featured");
    setPrice("₹");
    setDescription("");
    setBadge("");
    setImageUrl(null);
    setExtraField("");
    setTagValue(catSchema.tagOptions?.[0] ?? "");
    uploadedTempRef.current = [];
    setEditing("new");
  }

  function openEdit(item: TenantCatalogueItem) {
    setName(item.name);
    setCategory(item.category);
    setPrice(item.price);
    setDescription(item.description);
    setBadge(item.badge ?? "");
    setImageUrl(item.imageUrl ?? null);
    setExtraField(
      item.attributes?.[catSchema.extraFieldKey] ??
        item.weight ??
        item.cycle ??
        item.duration ??
        ""
    );
    setTagValue(
      (catSchema.tagFieldKey ? item.attributes?.[catSchema.tagFieldKey] : undefined) ??
        item.dietaryTag ??
        catSchema.tagOptions?.[0] ??
        ""
    );
    uploadedTempRef.current = [];
    setEditing(item);
  }

  async function closeDrawerCleanup() {
    const temps = uploadedTempRef.current;
    uploadedTempRef.current = [];
    setEditing(null);
    for (const u of temps) await deleteMediaByUrl(u);
  }

  async function handleFileSelect(file: File | null) {
    if (!file) return;
    setUploading(true);
    const uploaded = await uploadMedia("catalogue", file);
    setUploading(false);
    if (!uploaded) return;
    uploadedTempRef.current.push(uploaded.publicUrl);
    setImageUrl(uploaded.publicUrl);
  }

  async function saveInlinePrice(item: TenantCatalogueItem) {
    const nextPrice = inlinePriceVal.trim();
    setInlinePriceId(null);
    if (!nextPrice || nextPrice === item.price) return;
    setBusyId(item.id);
    try {
      const updated = await tenantApi<TenantCatalogueItem>(
        `/api/tenant/catalogue/${item.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ price: nextPrice }),
        }
      );
      patchWorkspace((prev) => ({
        ...prev,
        catalogue: prev.catalogue.map((i) => (i.id === item.id ? updated : i)),
      }));
      showToast(`Price updated to ${nextPrice}`);
    } catch {
      // Handled
    } finally {
      setBusyId(null);
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !price.trim()) return;

    setSaving(true);
    const previousSavedUrl =
      editing && editing !== "new" ? editing.imageUrl ?? null : null;

    const attributes: Record<string, string> = {
      ...(extraField.trim() ? { [catSchema.extraFieldKey]: extraField.trim() } : {}),
      ...(catSchema.tagFieldKey && tagValue.trim()
        ? { [catSchema.tagFieldKey]: tagValue.trim() }
        : {}),
    };

    const payload = {
      name: name.trim(),
      category: category.trim() || "General",
      price: price.trim(),
      description: description.trim(),
      badge: badge.trim() || null,
      imageUrl: imageUrl || null,
      attributes,
    };

    try {
      if (editing === "new") {
        const created = await tenantApi<TenantCatalogueItem>(
          "/api/tenant/catalogue",
          {
            method: "POST",
            body: JSON.stringify({
              ...payload,
              available: true,
              position: workspace!.catalogue.length,
            }),
          }
        );
        patchWorkspace((prev) => ({
          ...prev,
          catalogue: [...prev.catalogue, created],
        }));
        showToast("Added to your website");
      } else if (editing) {
        const updated = await tenantApi<TenantCatalogueItem>(
          `/api/tenant/catalogue/${editing.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
        patchWorkspace((prev) => ({
          ...prev,
          catalogue: prev.catalogue.map((i) => (i.id === editing.id ? updated : i)),
        }));
        showToast("Item updated");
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

  async function toggleAvailable(item: TenantCatalogueItem) {
    setBusyId(item.id);
    try {
      const updated = await tenantApi<TenantCatalogueItem>(
        `/api/tenant/catalogue/${item.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ available: !item.available }),
        }
      );
      patchWorkspace((prev) => ({
        ...prev,
        catalogue: prev.catalogue.map((i) => (i.id === item.id ? updated : i)),
      }));
      showToast(updated.available ? "Marked available" : "Hidden from site");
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
      await tenantApi(`/api/tenant/catalogue/${item.id}`, { method: "DELETE" });
      patchWorkspace((prev) => ({
        ...prev,
        catalogue: prev.catalogue.filter((i) => i.id !== item.id),
      }));
      if (item.imageUrl) await deleteMediaByUrl(item.imageUrl);
      setConfirmDelete(null);
      showToast("Item removed");
    } catch {
      // Handled
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <SectionHeader
        title={labels.catalogueTitle}
        subtitle={`${labels.catalogueSubtitle} Click any price to edit inline.`}
        action={
          <AdminButton onClick={openNew}>+ {labels.addItemLabel}</AdminButton>
        }
      />

      {/* Category Filter + Search */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  "h-8 cursor-pointer rounded-full border px-3 text-[12px] font-medium transition-colors",
                  active
                    ? "border-[var(--adm-accent-border)] bg-[var(--adm-accent-soft)] font-semibold text-[var(--adm-accent-ink)]"
                    : "border-[var(--adm-border)] bg-[var(--adm-surface)] text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search items…"
          className={cn(inputCls, "sm:max-w-[220px]")}
        />
      </div>

      {items.length === 0 ? (
        <EmptyState
          title={
            workspace.catalogue.length === 0
              ? `No ${labels.catalogueNav.toLowerCase()} items yet`
              : "No matching items"
          }
          description={
            workspace.catalogue.length === 0
              ? `Add your first item with pricing to showcase on your live website.`
              : "Try another category or clear your search filter."
          }
          action={
            workspace.catalogue.length === 0 ? (
              <AdminButton onClick={openNew}>
                + {labels.addItemLabel}
              </AdminButton>
            ) : undefined
          }
        />
      ) : (
        <AdminCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--adm-border)] bg-[var(--adm-bg)] text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--adm-muted)]">
                  <th className="px-4 py-2.5 sm:px-5">Item</th>
                  <th className="px-3 py-2.5">Category</th>
                  <th className="px-3 py-2.5">Price</th>
                  <th className="px-3 py-2.5">Visible</th>
                  <th className="px-4 py-2.5 text-right sm:px-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--adm-border-subtle)] text-[13px]">
                {items.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-[var(--adm-surface-hover)]"
                  >
                    <td className="px-4 py-3 sm:px-5">
                      <div className="flex items-center gap-3">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-10 w-10 shrink-0 rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface-alt)] text-[12px] font-semibold text-[var(--adm-muted)]">
                            {item.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-[var(--adm-text)]">
                              {item.name}
                            </span>
                            {item.badge && (
                              <span className="rounded bg-[var(--adm-accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--adm-accent-ink)]">
                                {item.badge}
                              </span>
                            )}
                            {catSchema.tagFieldKey &&
                              (item.attributes?.[catSchema.tagFieldKey] || item.dietaryTag) && (
                                <span className="rounded bg-[var(--adm-surface-alt)] px-1.5 py-0.5 text-[10px] text-[var(--adm-muted)]">
                                  {item.attributes?.[catSchema.tagFieldKey] ?? item.dietaryTag}
                                </span>
                              )}
                          </div>
                          {(item.attributes?.[catSchema.extraFieldKey] ||
                            item.weight ||
                            item.cycle ||
                            item.duration ||
                            item.description) && (
                            <p className="mt-0.5 line-clamp-1 max-w-[320px] text-[12px] text-[var(--adm-muted)]">
                              {[
                                item.attributes?.[catSchema.extraFieldKey] ??
                                  item.weight ??
                                  item.cycle ??
                                  item.duration,
                                item.description,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3 text-[12.5px] text-[var(--adm-muted)]">
                      {item.category}
                    </td>

                    {/* Inline Quick Price Edit */}
                    <td className="px-3 py-3">
                      {inlinePriceId === item.id ? (
                        <input
                          autoFocus
                          value={inlinePriceVal}
                          onChange={(e) => setInlinePriceVal(e.target.value)}
                          onBlur={() => void saveInlinePrice(item)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              void saveInlinePrice(item);
                            } else if (e.key === "Escape") {
                              setInlinePriceId(null);
                            }
                          }}
                          className="h-7 w-[92px] rounded-[6px] border border-[var(--adm-accent)] bg-[var(--adm-bg)] px-2 text-[12.5px] font-semibold tabular-nums text-[var(--adm-text)] outline-none"
                        />
                      ) : (
                        <button
                          type="button"
                          title="Click to edit price inline"
                          onClick={() => {
                            setInlinePriceId(item.id);
                            setInlinePriceVal(item.price);
                          }}
                          className="cursor-pointer rounded-[6px] px-1.5 py-0.5 font-semibold tabular-nums text-[var(--adm-text)] hover:bg-[var(--adm-surface-alt)]"
                        >
                          {item.price}
                        </button>
                      )}
                    </td>

                    <td className="px-3 py-3">
                      <AdminSwitch
                        checked={item.available}
                        disabled={busyId === item.id}
                        onChange={() => void toggleAvailable(item)}
                        label={`Toggle ${item.name}`}
                      />
                    </td>

                    <td className="px-4 py-3 text-right sm:px-5">
                      <div className="inline-flex items-center gap-1">
                        <AdminButton
                          variant="ghost"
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>
      )}

      {editing && (
        <AdminDrawer
          title={editing === "new" ? labels.addItemLabel : `Edit ${name}`}
          subtitle="Changes reflect directly on your live website."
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
                form="cat-form"
                disabled={saving || uploading}
              >
                {saving ? "Saving…" : "Save item"}
              </AdminButton>
            </>
          }
        >
          <form
            id="cat-form"
            onSubmit={(e) => void handleSave(e)}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <label htmlFor="cat-name" className={labelCls}>
                Name
              </label>
              <input
                id="cat-name"
                required
                maxLength={140}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="cat-group" className={labelCls}>
                  Category
                </label>
                <input
                  id="cat-group"
                  required
                  maxLength={80}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="cat-price" className={labelCls}>
                  Price
                </label>
                <input
                  id="cat-price"
                  required
                  maxLength={60}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className={labelCls}>
                Item photo{" "}
                <span className="font-normal text-[var(--adm-muted)]">
                  (optional · JPEG, PNG, WebP, max 5 MB)
                </span>
              </span>
              {imageUrl ? (
                <div className="overflow-hidden rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)]">
                  <img
                    src={imageUrl}
                    alt="Item preview"
                    className="h-32 w-full object-cover"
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
                  className="flex h-16 cursor-pointer items-center justify-center rounded-[var(--adm-radius-sm)] border border-dashed border-[var(--adm-border)] bg-[var(--adm-bg)] text-[12.5px] font-medium text-[var(--adm-muted)] hover:border-[var(--adm-accent)] disabled:opacity-50"
                >
                  {uploading ? "Uploading photo…" : "+ Upload item photo"}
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

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="cat-extra" className={labelCls}>
                  {catSchema.extraFieldLabel}
                </label>
                <input
                  id="cat-extra"
                  placeholder={catSchema.extraFieldPlaceholder}
                  value={extraField}
                  onChange={(e) => setExtraField(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="cat-badge" className={labelCls}>
                  Badge (optional)
                </label>
                <input
                  id="cat-badge"
                  maxLength={40}
                  placeholder="e.g. Popular"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            {catSchema.tagFieldKey && catSchema.tagOptions && catSchema.tagOptions.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <span className={labelCls}>{catSchema.tagLabel ?? "Tag"}</span>
                <div className="flex flex-wrap gap-1.5">
                  {catSchema.tagOptions.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setTagValue(tag)}
                      className={cn(
                        "h-8 cursor-pointer rounded-[var(--adm-radius-sm)] border px-3 text-[12px] font-medium",
                        tagValue === tag
                          ? "border-[var(--adm-accent-border)] bg-[var(--adm-accent-soft)] font-semibold text-[var(--adm-accent-ink)]"
                          : "border-[var(--adm-border)] bg-[var(--adm-bg)] text-[var(--adm-muted)]"
                      )}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="cat-desc" className={labelCls}>
                Short description
              </label>
              <textarea
                id="cat-desc"
                rows={3}
                maxLength={1000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={textareaCls}
              />
            </div>
          </form>
        </AdminDrawer>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete item?"
        description={`"${confirmDelete?.name ?? ""}" will be removed from your live website.`}
        confirmLabel="Delete item"
        busy={busyId === confirmDelete?.id}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => void executeDelete()}
      />
    </div>
  );
}

"use client";

import { FormEvent, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { businessLabels } from "../lib/labels";
import type { TenantCatalogueItem } from "../types";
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

export function CatalogueTab() {
  const { workspace, updateWorkspace } = useTenantAdmin();
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [editing, setEditing] = useState<TenantCatalogueItem | "new" | null>(
    null
  );

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [badge, setBadge] = useState("");
  const [extraField, setExtraField] = useState("");
  const [dietaryTag, setDietaryTag] = useState<"Veg" | "Eggless" | "Contains egg">("Veg");

  const categories = useMemo(() => {
    if (!workspace) return ["All"];
    const unique = Array.from(new Set(workspace.catalogue.map((i) => i.category)));
    return ["All", ...unique];
  }, [workspace]);

  const items = useMemo(() => {
    if (!workspace) return [];
    if (categoryFilter === "All") return workspace.catalogue;
    return workspace.catalogue.filter((i) => i.category === categoryFilter);
  }, [workspace, categoryFilter]);

  if (!workspace) return null;
  const labels = businessLabels[workspace.businessType];

  function openNew() {
    setName("");
    setCategory(categories[1] ?? "Featured");
    setPrice("₹");
    setDescription("");
    setBadge("");
    setExtraField("");
    setDietaryTag("Veg");
    setEditing("new");
  }

  function openEdit(item: TenantCatalogueItem) {
    setName(item.name);
    setCategory(item.category);
    setPrice(item.price);
    setDescription(item.description);
    setBadge(item.badge ?? "");
    setExtraField(item.weight ?? item.cycle ?? item.duration ?? "");
    setDietaryTag(item.dietaryTag ?? "Veg");
    setEditing(item);
  }

  function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !price.trim()) return;

    const payload: Partial<TenantCatalogueItem> = {
      name: name.trim(),
      category: category.trim() || "General",
      price: price.trim(),
      description: description.trim(),
      badge: badge.trim() || undefined,
      ...(workspace!.businessType === "bakery"
        ? { weight: extraField.trim() || undefined, dietaryTag }
        : workspace!.businessType === "gym"
          ? { cycle: extraField.trim() || undefined }
          : { duration: extraField.trim() || undefined }),
    };

    if (editing === "new") {
      updateWorkspace(
        (prev) => ({
          ...prev,
          catalogue: [
            {
              id: `item-${Date.now()}`,
              available: true,
              ...(payload as Omit<TenantCatalogueItem, "id" | "available">),
            },
            ...prev.catalogue,
          ],
        }),
        "Added to your website"
      );
    } else if (editing) {
      updateWorkspace(
        (prev) => ({
          ...prev,
          catalogue: prev.catalogue.map((i) =>
            i.id === editing.id ? { ...i, ...payload } : i
          ),
        }),
        "Item updated"
      );
    }
    setEditing(null);
  }

  function toggleAvailable(id: string) {
    updateWorkspace(
      (prev) => ({
        ...prev,
        catalogue: prev.catalogue.map((i) =>
          i.id === id ? { ...i, available: !i.available } : i
        ),
      }),
      "Availability updated"
    );
  }

  function handleDelete(id: string) {
    updateWorkspace(
      (prev) => ({
        ...prev,
        catalogue: prev.catalogue.filter((i) => i.id !== id),
      }),
      "Item removed"
    );
  }

  return (
    <div>
      <SectionHeader
        title={labels.catalogueTitle}
        subtitle={labels.catalogueSubtitle}
        action={
          <AdminButton onClick={openNew}>+ {labels.addItemLabel}</AdminButton>
        }
      />

      {/* Category chips */}
      <div className="mb-5 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={cn(
              "cursor-pointer rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors",
              categoryFilter === cat
                ? "border-[var(--adm-accent)] bg-[var(--adm-accent)] text-[var(--adm-accent-text)]"
                : "border-[var(--adm-border)] bg-[var(--adm-surface)] text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item) => (
          <AdminCard key={item.id} className="flex flex-col p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--adm-muted)]">
                  <span>{item.category}</span>
                  {item.dietaryTag && (
                    <span className="rounded bg-[var(--adm-surface-alt)] px-1.5 py-0.5 text-[10px] text-[var(--adm-text)]">
                      {item.dietaryTag}
                    </span>
                  )}
                  {item.badge && (
                    <span className="rounded bg-[var(--adm-accent)] px-1.5 py-0.5 text-[10px] text-[var(--adm-accent-text)]">
                      {item.badge}
                    </span>
                  )}
                </div>
                <h2 className="mt-1.5 text-[17px] font-bold text-[var(--adm-text)] [font-family:var(--adm-heading-font)]">
                  {item.name}
                </h2>
              </div>

              <div className="flex flex-col items-end gap-1">
                <AdminSwitch
                  checked={item.available}
                  onChange={() => toggleAvailable(item.id)}
                  label={`Toggle ${item.name}`}
                />
                <span className="text-[10.5px] text-[var(--adm-muted)]">
                  {item.available ? "Available" : "Hidden"}
                </span>
              </div>
            </div>

            <p className="mt-2 flex-1 text-[13px] leading-[1.55] text-[var(--adm-muted)]">
              {item.description}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--adm-border)] pt-3.5">
              <div className="flex items-baseline gap-2">
                <span className="text-[17px] font-bold text-[var(--adm-accent)]">
                  {item.price}
                </span>
                <span className="text-[12px] text-[var(--adm-muted)]">
                  {item.weight ?? item.cycle ?? item.duration ?? ""}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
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
                  className="text-[var(--adm-danger-text)]"
                  onClick={() => handleDelete(item.id)}
                >
                  Delete
                </AdminButton>
              </div>
            </div>
          </AdminCard>
        ))}
      </div>

      {editing && (
        <AdminDrawer
          title={editing === "new" ? labels.addItemLabel : `Edit ${name}`}
          subtitle="Changes reflect directly on your customer website."
          onClose={() => setEditing(null)}
          footer={
            <>
              <AdminButton variant="secondary" onClick={() => setEditing(null)}>
                Cancel
              </AdminButton>
              <AdminButton type="submit" form="cat-form">
                Save item
              </AdminButton>
            </>
          }
        >
          <form
            id="cat-form"
            onSubmit={handleSave}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <label htmlFor="cat-name" className={labelCls}>
                Name
              </label>
              <input
                id="cat-name"
                required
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
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="cat-extra" className={labelCls}>
                  {workspace.businessType === "bakery"
                    ? "Weight / pack"
                    : workspace.businessType === "gym"
                      ? "Billing cycle"
                      : "Duration"}
                </label>
                <input
                  id="cat-extra"
                  placeholder={
                    workspace.businessType === "bakery"
                      ? "e.g. 500g, 1kg"
                      : workspace.businessType === "gym"
                        ? "e.g. Monthly"
                        : "e.g. 45 min"
                  }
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
                  placeholder="e.g. Popular"
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            {workspace.businessType === "bakery" && (
              <div className="flex flex-col gap-1.5">
                <span className={labelCls}>Dietary tag</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["Veg", "Eggless", "Contains egg"] as const).map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setDietaryTag(tag)}
                      className={cn(
                        "h-9 cursor-pointer rounded-[var(--adm-radius-sm)] border text-[12px] font-semibold",
                        dietaryTag === tag
                          ? "border-[var(--adm-accent)] bg-[var(--adm-accent)] text-[var(--adm-accent-text)]"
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
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={textareaCls}
              />
            </div>
          </form>
        </AdminDrawer>
      )}
    </div>
  );
}

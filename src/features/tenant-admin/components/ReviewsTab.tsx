"use client";

import { FormEvent, useState } from "react";
import { useTenantAdmin } from "../context/TenantAdminContext";
import type { TenantReviewItem } from "../types";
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

export function ReviewsTab() {
  const { workspace, tenantApi, patchWorkspace, hasFeature, showToast } =
    useTenantAdmin();

  const [placeIdDraft, setPlaceIdDraft] = useState(
    workspace?.googlePlaceId ?? ""
  );
  const [savingPlace, setSavingPlace] = useState(false);

  const [editing, setEditing] = useState<TenantReviewItem | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<TenantReviewItem | null>(null);
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [dateLabel, setDateLabel] = useState("Verified customer");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  if (!workspace) return null;

  const unlocked = hasFeature("google_reviews");

  function openNew() {
    setAuthor("");
    setRating(5);
    setComment("");
    setDateLabel("Verified customer");
    setEditing("new");
  }

  function openEdit(rev: TenantReviewItem) {
    setAuthor(rev.author);
    setRating(rev.rating);
    setComment(rev.comment);
    setDateLabel(rev.dateLabel);
    setEditing(rev);
  }

  async function saveGoogleSettings(nextConnected?: boolean) {
    if (!unlocked) return;
    setSavingPlace(true);
    try {
      const payload =
        nextConnected !== undefined
          ? { googleConnected: nextConnected, googlePlaceId: placeIdDraft.trim() || null }
          : { googlePlaceId: placeIdDraft.trim() || null };
      await tenantApi("/api/tenant/settings", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      patchWorkspace((prev) => ({
        ...prev,
        googlePlaceId: placeIdDraft.trim(),
        googleConnected:
          nextConnected !== undefined ? nextConnected : prev.googleConnected,
      }));
      showToast("Google reviews settings saved");
    } catch {
      // Handled
    } finally {
      setSavingPlace(false);
    }
  }

  async function handleSaveReview(e: FormEvent) {
    e.preventDefault();
    if (!unlocked || !author.trim()) return;
    setSaving(true);
    try {
      const payload = {
        source: "manual",
        author: author.trim(),
        rating,
        comment: comment.trim(),
        reviewedAtLabel: dateLabel.trim() || "Verified customer",
      };
      if (editing === "new") {
        const created = await tenantApi<TenantReviewItem>("/api/tenant/reviews", {
          method: "POST",
          body: JSON.stringify({ ...payload, visible: true }),
        });
        patchWorkspace((prev) => ({
          ...prev,
          reviews: [created, ...prev.reviews],
        }));
        showToast("Review added");
      } else if (editing) {
        const updated = await tenantApi<TenantReviewItem>(
          `/api/tenant/reviews/${editing.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
        patchWorkspace((prev) => ({
          ...prev,
          reviews: prev.reviews.map((r) => (r.id === editing.id ? updated : r)),
        }));
        showToast("Review updated");
      }
      setEditing(null);
    } catch {
      // Handled
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleReview(rev: TenantReviewItem) {
    if (!unlocked) return;
    setBusyId(rev.id);
    try {
      const updated = await tenantApi<TenantReviewItem>(
        `/api/tenant/reviews/${rev.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ visible: !rev.visible }),
        }
      );
      patchWorkspace((prev) => ({
        ...prev,
        reviews: prev.reviews.map((r) => (r.id === rev.id ? updated : r)),
      }));
      showToast(updated.visible ? "Shown on site" : "Hidden from site");
    } catch {
      // Handled
    } finally {
      setBusyId(null);
    }
  }

  async function executeDelete() {
    if (!confirmDelete || !unlocked) return;
    const rev = confirmDelete;
    setBusyId(rev.id);
    try {
      await tenantApi(`/api/tenant/reviews/${rev.id}`, { method: "DELETE" });
      patchWorkspace((prev) => ({
        ...prev,
        reviews: prev.reviews.filter((r) => r.id !== rev.id),
      }));
      setConfirmDelete(null);
      showToast("Review deleted");
    } catch {
      // Handled
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <SectionHeader
        title="Reviews"
        subtitle="Manage customer testimonials and link your Google Business Profile."
        action={unlocked ? <AdminButton onClick={openNew}>+ Add review</AdminButton> : undefined}
      />

      {!unlocked ? (
        <AdminCard className="border-[var(--adm-accent-border)] bg-[var(--adm-accent-soft)] p-6">
          <StatusPill tone="accent">Pro &amp; Super feature</StatusPill>
          <p className="mt-2.5 text-[15px] font-semibold text-[var(--adm-text)]">
            Upgrade to manage customer &amp; Google reviews
          </p>
          <p className="mt-1 max-w-[540px] text-[13px] leading-[1.55] text-[var(--adm-muted)]">
            Upgrading unlocks full control to add, curate, hide, and sync verified
            Google Business Profile reviews right from this panel.
          </p>
        </AdminCard>
      ) : (
        <div className="flex flex-col gap-5">
          <AdminCard className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-[14px] font-semibold text-[var(--adm-text)]">
                    Google Business Profile
                  </p>
                  <StatusPill tone={workspace.googleConnected ? "ok" : "neutral"}>
                    {workspace.googleConnected ? "Connected" : "Not connected"}
                  </StatusPill>
                </div>
                <p className="mt-0.5 text-[12px] text-[var(--adm-muted)]">
                  Link your Google Place ID to display verified ratings on your website.
                </p>
              </div>
              <AdminSwitch
                checked={workspace.googleConnected}
                disabled={savingPlace}
                onChange={() => void saveGoogleSettings(!workspace.googleConnected)}
                label="Toggle Google reviews connection"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-end gap-2 border-t border-[var(--adm-border-subtle)] pt-4">
              <div className="min-w-[220px] flex-1">
                <label htmlFor="google-place-id" className={labelCls}>
                  Google Place ID
                </label>
                <input
                  id="google-place-id"
                  maxLength={255}
                  placeholder="e.g. ChIJN1t_tDeuEmsRUsoyG83frY4"
                  value={placeIdDraft}
                  onChange={(e) => setPlaceIdDraft(e.target.value)}
                  className={`${inputCls} mt-1 font-mono text-[12.5px]`}
                />
              </div>
              <AdminButton
                variant="secondary"
                disabled={savingPlace}
                onClick={() => void saveGoogleSettings()}
              >
                {savingPlace ? "Saving…" : "Save Place ID"}
              </AdminButton>
            </div>
          </AdminCard>

          {workspace.reviews.length === 0 ? (
            <EmptyState
              title="0 customer reviews yet"
              description="Add real testimonials from happy customers — your website honestly shows 0 reviews until you add one."
              action={<AdminButton onClick={openNew}>+ Add first review</AdminButton>}
            />
          ) : (
            <AdminCard className="overflow-hidden">
              <ul className="divide-y divide-[var(--adm-border-subtle)]">
                {workspace.reviews.map((rev) => (
                  <li
                    key={rev.id}
                    className="flex flex-col gap-2.5 px-5 py-4 transition-colors hover:bg-[var(--adm-surface-hover)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[13.5px] font-semibold text-[var(--adm-text)]">
                            {rev.author}
                          </span>
                          <span className="text-[12.5px] text-[#d97706]">
                            {"★".repeat(Math.max(1, Math.min(5, rev.rating)))}
                            {"☆".repeat(Math.max(0, 5 - rev.rating))}
                          </span>
                          {rev.dateLabel && (
                            <span className="text-[11.5px] text-[var(--adm-muted)]">
                              · {rev.dateLabel}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[13px] leading-[1.55] text-[var(--adm-muted)]">
                          “{rev.comment}”
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <AdminSwitch
                          checked={rev.visible}
                          disabled={busyId === rev.id}
                          onChange={() => void handleToggleReview(rev)}
                          label={`Show review by ${rev.author}`}
                        />
                        <AdminButton
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(rev)}
                        >
                          Edit
                        </AdminButton>
                        <AdminButton
                          variant="ghost"
                          size="sm"
                          disabled={busyId === rev.id}
                          className="text-[var(--adm-danger-text)]"
                          onClick={() => setConfirmDelete(rev)}
                        >
                          Delete
                        </AdminButton>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </AdminCard>
          )}

          {editing && (
            <AdminDrawer
              title={editing === "new" ? "Add customer review" : "Edit review"}
              onClose={() => setEditing(null)}
              footer={
                <>
                  <AdminButton variant="secondary" onClick={() => setEditing(null)}>
                    Cancel
                  </AdminButton>
                  <AdminButton type="submit" form="review-form" disabled={saving}>
                    {saving ? "Saving…" : "Save review"}
                  </AdminButton>
                </>
              }
            >
              <form
                id="review-form"
                onSubmit={(e) => void handleSaveReview(e)}
                className="flex flex-col gap-4"
              >
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="rev-author" className={labelCls}>
                    Customer name
                  </label>
                  <input
                    id="rev-author"
                    required
                    maxLength={120}
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="rev-rating" className={labelCls}>
                      Rating
                    </label>
                    <select
                      id="rev-rating"
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className={inputCls}
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? "star" : "stars"}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="rev-date" className={labelCls}>
                      Label (optional)
                    </label>
                    <input
                      id="rev-date"
                      maxLength={80}
                      placeholder="e.g. 2 weeks ago"
                      value={dateLabel}
                      onChange={(e) => setDateLabel(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="rev-comment" className={labelCls}>
                    Review text
                  </label>
                  <textarea
                    id="rev-comment"
                    required
                    rows={4}
                    maxLength={2000}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className={textareaCls}
                  />
                </div>
              </form>
            </AdminDrawer>
          )}

          <ConfirmDialog
            open={Boolean(confirmDelete)}
            title="Delete review?"
            description={`The review by "${confirmDelete?.author ?? ""}" will be removed permanently.`}
            confirmLabel="Delete review"
            busy={busyId === confirmDelete?.id}
            onCancel={() => setConfirmDelete(null)}
            onConfirm={() => void executeDelete()}
          />
        </div>
      )}
    </div>
  );
}

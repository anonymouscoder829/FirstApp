"use client";

import { FormEvent, useRef, useState } from "react";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { businessLabels } from "../lib/labels";
import type { TenantTeamMember } from "../types";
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

export function TeamTab() {
  const {
    workspace,
    tenantApi,
    uploadMedia,
    deleteMediaByUrl,
    patchWorkspace,
    showToast,
  } = useTenantAdmin();

  const [editing, setEditing] = useState<TenantTeamMember | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<TenantTeamMember | null>(null);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [bio, setBio] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const uploadedTempRef = useRef<string[]>([]);
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!workspace) return null;
  const labels = businessLabels[workspace.businessType];

  function openNew() {
    setName("");
    setRole("");
    setBio("");
    setPhotoUrl(null);
    uploadedTempRef.current = [];
    setEditing("new");
  }

  function openEdit(member: TenantTeamMember) {
    setName(member.name);
    setRole(member.role);
    setBio(member.bio);
    setPhotoUrl(member.photoUrl ?? null);
    uploadedTempRef.current = [];
    setEditing(member);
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
    const uploaded = await uploadMedia("team", file);
    setUploading(false);
    if (!uploaded) return;
    uploadedTempRef.current.push(uploaded.publicUrl);
    setPhotoUrl(uploaded.publicUrl);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !role.trim()) return;
    setSaving(true);
    const previousSavedUrl =
      editing && editing !== "new" ? editing.photoUrl ?? null : null;

    const payload = {
      name: name.trim(),
      role: role.trim(),
      bio: bio.trim(),
      photoUrl: photoUrl || null,
    };

    try {
      if (editing === "new") {
        const created = await tenantApi<TenantTeamMember>("/api/tenant/team", {
          method: "POST",
          body: JSON.stringify({
            ...payload,
            visible: true,
            position: workspace!.team.length,
          }),
        });
        patchWorkspace((prev) => ({
          ...prev,
          team: [...prev.team, created],
        }));
        showToast("Team member added");
      } else if (editing) {
        const updated = await tenantApi<TenantTeamMember>(
          `/api/tenant/team/${editing.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
        patchWorkspace((prev) => ({
          ...prev,
          team: prev.team.map((m) => (m.id === editing.id ? updated : m)),
        }));
        showToast("Team member updated");
      }

      const tempsToClean = uploadedTempRef.current.filter((u) => u !== photoUrl);
      uploadedTempRef.current = [];
      setEditing(null);
      for (const u of tempsToClean) await deleteMediaByUrl(u);
      if (previousSavedUrl && previousSavedUrl !== photoUrl) {
        await deleteMediaByUrl(previousSavedUrl);
      }
    } catch {
      // Handled
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(member: TenantTeamMember) {
    setBusyId(member.id);
    try {
      const updated = await tenantApi<TenantTeamMember>(
        `/api/tenant/team/${member.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ visible: !member.visible }),
        }
      );
      patchWorkspace((prev) => ({
        ...prev,
        team: prev.team.map((m) => (m.id === member.id ? updated : m)),
      }));
      showToast(updated.visible ? "Visible on site" : "Hidden from site");
    } catch {
      // Handled
    } finally {
      setBusyId(null);
    }
  }

  async function executeDelete() {
    if (!confirmDelete) return;
    const member = confirmDelete;
    setBusyId(member.id);
    try {
      await tenantApi(`/api/tenant/team/${member.id}`, { method: "DELETE" });
      patchWorkspace((prev) => ({
        ...prev,
        team: prev.team.filter((m) => m.id !== member.id),
      }));
      if (member.photoUrl) await deleteMediaByUrl(member.photoUrl);
      setConfirmDelete(null);
      showToast("Team member removed");
    } catch {
      // Handled
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <SectionHeader
        title={labels.teamTitle}
        subtitle={labels.teamSubtitle}
        action={
          <AdminButton onClick={openNew}>+ {labels.addTeamLabel}</AdminButton>
        }
      />

      {workspace.team.length === 0 ? (
        <EmptyState
          title="No team members added yet"
          description="Introduce your team to build personal trust with new visitors."
          action={<AdminButton onClick={openNew}>+ {labels.addTeamLabel}</AdminButton>}
        />
      ) : (
        <AdminCard className="overflow-hidden">
          <ul className="divide-y divide-[var(--adm-border-subtle)]">
            {workspace.team.map((member) => (
              <li
                key={member.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--adm-surface-hover)] sm:px-5"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {member.photoUrl ? (
                    <img
                      src={member.photoUrl}
                      alt={member.name}
                      className="h-10 w-10 shrink-0 rounded-full border border-[var(--adm-border)] object-cover"
                    />
                  ) : (
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--adm-surface-alt)] text-[14px] font-semibold text-[var(--adm-text)]">
                      {member.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-[13.5px] font-semibold text-[var(--adm-text)]">
                        {member.name}
                      </p>
                      <span className="text-[12px] font-medium text-[var(--adm-accent-ink)]">
                        {member.role}
                      </span>
                    </div>
                    {member.bio && (
                      <p className="truncate text-[12px] text-[var(--adm-muted)]">
                        {member.bio}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <AdminSwitch
                    checked={member.visible}
                    disabled={busyId === member.id}
                    onChange={() => void handleToggle(member)}
                    label={`Show ${member.name}`}
                  />
                  <AdminButton
                    variant="ghost"
                    size="sm"
                    onClick={() => openEdit(member)}
                  >
                    Edit
                  </AdminButton>
                  <AdminButton
                    variant="ghost"
                    size="sm"
                    disabled={busyId === member.id}
                    className="text-[var(--adm-danger-text)]"
                    onClick={() => setConfirmDelete(member)}
                  >
                    Remove
                  </AdminButton>
                </div>
              </li>
            ))}
          </ul>
        </AdminCard>
      )}

      {editing && (
        <AdminDrawer
          title={editing === "new" ? labels.addTeamLabel : `Edit ${name}`}
          subtitle="Shown in your website's team section."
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
                form="team-form"
                disabled={saving || uploading}
              >
                {saving ? "Saving…" : "Save"}
              </AdminButton>
            </>
          }
        >
          <form
            id="team-form"
            onSubmit={(e) => void handleSave(e)}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <span className={labelCls}>Portrait photo (optional)</span>
              <div className="flex items-center gap-3">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt="Portrait preview"
                    className="h-14 w-14 rounded-full border border-[var(--adm-border)] object-cover"
                  />
                ) : (
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-[var(--adm-border)] bg-[var(--adm-bg)] text-[16px] font-semibold text-[var(--adm-muted)]">
                    {name.charAt(0) || "?"}
                  </span>
                )}
                <div className="flex flex-wrap gap-2">
                  <AdminButton
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={uploading}
                    onClick={() => fileRef.current?.click()}
                  >
                    {uploading
                      ? "Uploading…"
                      : photoUrl
                        ? "Replace photo"
                        : "Upload photo"}
                  </AdminButton>
                  {photoUrl && (
                    <AdminButton
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-[var(--adm-danger-text)]"
                      onClick={() => setPhotoUrl(null)}
                    >
                      Remove
                    </AdminButton>
                  )}
                </div>
              </div>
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
              <label htmlFor="tm-name" className={labelCls}>
                Name
              </label>
              <input
                id="tm-name"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="tm-role" className={labelCls}>
                Role / specialty
              </label>
              <input
                id="tm-role"
                required
                maxLength={120}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className={inputCls}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="tm-bio" className={labelCls}>
                Short intro (optional)
              </label>
              <textarea
                id="tm-bio"
                rows={3}
                maxLength={1000}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className={textareaCls}
              />
            </div>
          </form>
        </AdminDrawer>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Remove team member?"
        description={`"${confirmDelete?.name ?? ""}" will be removed from your website.`}
        confirmLabel="Remove"
        busy={busyId === confirmDelete?.id}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => void executeDelete()}
      />
    </div>
  );
}

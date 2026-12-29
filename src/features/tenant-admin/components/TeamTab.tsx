"use client";

import { FormEvent, useState } from "react";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { businessLabels } from "../lib/labels";
import {
  AdminButton,
  AdminCard,
  AdminSwitch,
  SectionHeader,
  inputCls,
  labelCls,
} from "./ui";

export function TeamTab() {
  const { workspace, updateWorkspace } = useTenantAdmin();
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [bio, setBio] = useState("");

  if (!workspace) return null;
  const labels = businessLabels[workspace.businessType];

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !role.trim()) return;
    updateWorkspace(
      (prev) => ({
        ...prev,
        team: [
          ...prev.team,
          {
            id: `tm-${Date.now()}`,
            name: name.trim(),
            role: role.trim(),
            bio: bio.trim(),
            visible: true,
          },
        ],
      }),
      "Team member added"
    );
    setName("");
    setRole("");
    setBio("");
  }

  return (
    <div>
      <SectionHeader
        title={labels.teamTitle}
        subtitle={labels.teamSubtitle}
      />

      <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        {workspace.team.map((member) => (
          <AdminCard key={member.id} className="flex flex-col gap-3 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--adm-surface-alt)] text-[16px] font-bold text-[var(--adm-accent)] [font-family:var(--adm-heading-font)]">
                  {member.name.charAt(0)}
                </span>
                <div>
                  <h2 className="text-[16px] font-bold text-[var(--adm-text)]">
                    {member.name}
                  </h2>
                  <p className="text-[12.5px] font-medium text-[var(--adm-accent)]">
                    {member.role}
                  </p>
                </div>
              </div>
              <AdminSwitch
                checked={member.visible}
                onChange={() =>
                  updateWorkspace(
                    (prev) => ({
                      ...prev,
                      team: prev.team.map((m) =>
                        m.id === member.id ? { ...m, visible: !m.visible } : m
                      ),
                    }),
                    "Updated visibility"
                  )
                }
                label={`Show ${member.name}`}
              />
            </div>

            {member.bio && (
              <p className="text-[13px] leading-relaxed text-[var(--adm-muted)]">
                {member.bio}
              </p>
            )}

            <div className="flex justify-end">
              <AdminButton
                variant="ghost"
                size="sm"
                className="text-[var(--adm-danger-text)]"
                onClick={() =>
                  updateWorkspace(
                    (prev) => ({
                      ...prev,
                      team: prev.team.filter((m) => m.id !== member.id),
                    }),
                    "Team member removed"
                  )
                }
              >
                Remove
              </AdminButton>
            </div>
          </AdminCard>
        ))}
      </div>

      <AdminCard className="p-5">
        <h2 className="mb-3 text-[15px] font-bold text-[var(--adm-text)] [font-family:var(--adm-heading-font)]">
          {labels.addTeamLabel}
        </h2>
        <form
          onSubmit={handleAdd}
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <div>
            <label htmlFor="tm-name" className={labelCls}>
              Name
            </label>
            <input
              id="tm-name"
              required
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="tm-role" className={labelCls}>
              Role / specialty
            </label>
            <input
              id="tm-role"
              required
              placeholder="e.g. Senior Stylist"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="tm-bio" className={labelCls}>
              Short intro
            </label>
            <input
              id="tm-bio"
              placeholder="One line bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
          <div className="sm:col-span-3 sm:flex sm:justify-end">
            <AdminButton type="submit">+ {labels.addTeamLabel}</AdminButton>
          </div>
        </form>
      </AdminCard>
    </div>
  );
}

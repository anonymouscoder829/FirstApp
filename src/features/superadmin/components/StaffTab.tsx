"use client";

import { FormEvent, useState } from "react";
import { useSuperadmin } from "../context/SuperadminContext";
import { formatRelativeTime } from "../lib/format";
import type { AdminRole, AdminUser } from "../types";
import { ConfirmActionModal } from "./ConfirmActionModal";
import { RoleBadge } from "./StatusBadge";

const PERMISSION_ROWS = [
  { label: "View tenants, billing & audit log", superuser: true, support: true },
  { label: "Record manual payment & extend", superuser: true, support: true },
  { label: "Flag or clear content moderation", superuser: true, support: true },
  { label: "Open tenant preview (audit-logged)", superuser: true, support: true },
  { label: "Change tenant status or plan tier", superuser: true, support: false },
  { label: "Modify feature flags & overrides", superuser: true, support: false },
  { label: "Add or disable staff accounts", superuser: true, support: false },
];

export function StaffTab() {
  const { state, session, isSuperuser, addStaffMember, toggleStaffActive } =
    useSuperadmin();

  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("support");
  const [issuedCreds, setIssuedCreds] = useState<{
    email: string;
    password: string;
  } | null>(null);
  const [confirmMember, setConfirmMember] = useState<AdminUser | null>(null);
  const [toggling, setToggling] = useState(false);

  async function handleAdd(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isSuperuser || !name.trim() || !email.trim()) return;
    const createdEmail = email.trim().toLowerCase();
    const res = await addStaffMember(name, email, role);
    if (res) {
      setIssuedCreds({ email: createdEmail, password: res.temporaryPassword });
      setName("");
      setEmail("");
      setRole("support");
      setShowAddForm(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eceef2] px-5 py-3.5">
          <div>
            <h2 className="text-[14px] font-semibold text-[#111827]">
              Admin &amp; support members
            </h2>
            {!isSuperuser && (
              <p className="mt-0.5 text-[12px] text-[#6b7280]">
                Read-only — only Superuser can add or disable staff.
              </p>
            )}
          </div>
          {isSuperuser && (
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="h-8 cursor-pointer rounded-md bg-[#111827] px-3 text-[12.5px] font-medium text-white hover:bg-[#1f2937]"
            >
              {showAddForm ? "Cancel" : "Add member"}
            </button>
          )}
        </div>

        {issuedCreds && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#abefc6] bg-[#ecfdf3] px-5 py-3 text-[12.5px] text-[#065f46]">
            <div>
              <p className="font-medium">
                Staff account created — share this one-time password securely:
              </p>
              <p className="mt-0.5 font-mono text-[12px]">
                {issuedCreds.email} · {issuedCreds.password}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIssuedCreds(null)}
              className="cursor-pointer rounded border border-[#abefc6] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#065f46]"
            >
              Dismiss
            </button>
          </div>
        )}

        {showAddForm && isSuperuser && (
          <form
            onSubmit={handleAdd}
            className="flex flex-wrap items-end gap-3 border-b border-[#eceef2] bg-[#fafbfc] px-5 py-4"
          >
            <div className="flex min-w-[160px] flex-1 flex-col gap-1">
              <label htmlFor="staff-name" className="text-[11.5px] font-medium text-[#374151]">
                Name
              </label>
              <input
                id="staff-name"
                type="text"
                required
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-8.5 rounded-md border border-[#d1d5db] bg-white px-2.5 text-[13px] outline-none focus:border-[#111827]"
              />
            </div>
            <div className="flex min-w-[190px] flex-1 flex-col gap-1">
              <label htmlFor="staff-email" className="text-[11.5px] font-medium text-[#374151]">
                Email
              </label>
              <input
                id="staff-email"
                type="email"
                required
                placeholder="staff@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-8.5 rounded-md border border-[#d1d5db] bg-white px-2.5 text-[13px] outline-none focus:border-[#111827]"
              />
            </div>
            <div className="flex w-[140px] flex-col gap-1">
              <label htmlFor="staff-role" className="text-[11.5px] font-medium text-[#374151]">
                Role
              </label>
              <select
                id="staff-role"
                value={role}
                onChange={(e) => setRole(e.target.value as AdminRole)}
                className="h-8.5 rounded-md border border-[#d1d5db] bg-white px-2.5 text-[13px]"
              >
                <option value="support">Support</option>
                <option value="superuser">Superuser</option>
              </select>
            </div>
            <button
              type="submit"
              className="h-8.5 cursor-pointer rounded-md bg-[#111827] px-3.5 text-[12.5px] font-medium text-white hover:bg-[#1f2937]"
            >
              Save
            </button>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#eceef2] bg-[#fafbfc] text-[11.5px] font-medium text-[#6b7280]">
                <th className="py-2.5 pl-5 pr-4 font-medium">Member</th>
                <th className="px-4 py-2.5 font-medium">Role</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Last active</th>
                <th className="py-2.5 pl-4 pr-5 text-right font-medium">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f3f5] text-[13px]">
              {state.staff.map((user) => {
                const isSelf = user.id === session?.id;
                return (
                  <tr key={user.id} className="hover:bg-[#f9fafb]">
                    <td className="py-3 pl-5 pr-4">
                      <p className="font-medium text-[#111827]">
                        {user.name}{" "}
                        {isSelf && (
                          <span className="text-[11.5px] font-normal text-[#868c98]">
                            (you)
                          </span>
                        )}
                      </p>
                      <p className="text-[12px] text-[#6b7280]">{user.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#374151]">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            user.active ? "bg-[#12b76a]" : "bg-[#9ca3af]"
                          }`}
                        />
                        {user.active ? "Active" : "Disabled"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[12.5px] text-[#6b7280]">
                      {formatRelativeTime(user.lastLoginAt)}
                    </td>
                    <td className="py-3 pl-4 pr-5 text-right">
                      {isSuperuser && !isSelf ? (
                        <button
                          type="button"
                          onClick={() => setConfirmMember(user)}
                          className="cursor-pointer rounded-md border border-[#d1d5db] bg-white px-2.5 py-1 text-[12px] font-medium text-[#374151] hover:bg-[#f3f4f6]"
                        >
                          {user.active ? "Disable" : "Reactivate"}
                        </button>
                      ) : (
                        <span className="text-[12px] text-[#9ca3af]">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Role permissions */}
      <section className="overflow-hidden rounded-xl border border-[#e6e8ec] bg-white">
        <div className="border-b border-[#eceef2] px-5 py-3.5">
          <h2 className="text-[14px] font-semibold text-[#111827]">
            Permissions
          </h2>
        </div>

        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#eceef2] bg-[#fafbfc] text-[11.5px] font-medium text-[#6b7280]">
              <th className="py-2.5 pl-5 pr-4 font-medium">Action</th>
              <th className="px-4 py-2.5 text-center font-medium">Superuser</th>
              <th className="py-2.5 pl-4 pr-5 text-center font-medium">
                Support
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1f3f5] text-[13px]">
            {PERMISSION_ROWS.map((row) => (
              <tr key={row.label}>
                <td className="py-2.5 pl-5 pr-4 text-[#374151]">{row.label}</td>
                <td className="px-4 py-2.5 text-center font-medium text-[#067647]">
                  {row.superuser ? "Yes" : "—"}
                </td>
                <td className="py-2.5 pl-4 pr-5 text-center font-medium">
                  {row.support ? (
                    <span className="text-[#067647]">Yes</span>
                  ) : (
                    <span className="text-[#9ca3af]">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <ConfirmActionModal
        open={Boolean(confirmMember)}
        title={
          confirmMember?.active
            ? `Disable ${confirmMember.name}?`
            : `Reactivate ${confirmMember?.name ?? "member"}?`
        }
        description={
          confirmMember?.active
            ? `${confirmMember.name} (${confirmMember.email}) will immediately lose access to the Superadmin console until reactivated.`
            : `${confirmMember?.name ?? "This member"} will regain access with the ${confirmMember?.role ?? "support"} role.`
        }
        confirmLabel={confirmMember?.active ? "Disable account" : "Reactivate"}
        tone={confirmMember?.active ? "danger" : "primary"}
        busy={toggling}
        onCancel={() => setConfirmMember(null)}
        onConfirm={async () => {
          if (!confirmMember) return;
          setToggling(true);
          try {
            await toggleStaffActive(confirmMember.id);
            setConfirmMember(null);
          } finally {
            setToggling(false);
          }
        }}
      />
    </div>
  );
}

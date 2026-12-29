"use client";

import { FormEvent, useState } from "react";
import { useTenantAdmin } from "../context/TenantAdminContext";
import type { TenantWorkspaceData } from "../types";
import {
  AdminButton,
  AdminCard,
  AdminSwitch,
  SectionHeader,
  inputCls,
  labelCls,
  textareaCls,
} from "./ui";

export function ContactBranchesTab() {
  const { workspace, updateWorkspace, showToast, hasFeature } = useTenantAdmin();
  const [branchName, setBranchName] = useState("");
  const [branchAddress, setBranchAddress] = useState("");
  const [branchPhone, setBranchPhone] = useState("");

  if (!workspace) return null;
  const canAddBranches = hasFeature("extra_branches");

  function setContactField(
    key: keyof TenantWorkspaceData["contact"],
    value: string
  ) {
    updateWorkspace((prev) => ({
      ...prev,
      contact: { ...prev.contact, [key]: value },
    }));
  }

  function handleAddBranch(e: FormEvent) {
    e.preventDefault();
    if (!branchName.trim() || !branchAddress.trim()) return;
    updateWorkspace(
      (prev) => ({
        ...prev,
        branches: [
          ...prev.branches,
          {
            id: `br-${Date.now()}`,
            name: branchName.trim(),
            address: branchAddress.trim(),
            phone: branchPhone.trim() || prev.contact.primaryPhone,
            hours: "Daily",
          },
        ],
      }),
      "Branch added"
    );
    setBranchName("");
    setBranchAddress("");
    setBranchPhone("");
  }

  return (
    <div className="flex flex-col gap-6">
      <SectionHeader
        title="Contact & Branches"
        subtitle="Your WhatsApp number powers the floating chat button across your entire site."
        action={
          <AdminButton onClick={() => showToast("Contact details saved")}>
            Save changes
          </AdminButton>
        }
      />

      {/* Top Announcement Bar */}
      <AdminCard className="p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-bold text-[var(--adm-text)]">
              Top announcement bar
            </h2>
            <p className="text-[12px] text-[var(--adm-muted)]">
              Great for holiday hours, festival specials or flash notices.
            </p>
          </div>
          <AdminSwitch
            checked={workspace.announcementEnabled}
            onChange={() =>
              updateWorkspace(
                (prev) => ({
                  ...prev,
                  announcementEnabled: !prev.announcementEnabled,
                }),
                "Announcement strip updated"
              )
            }
            label="Toggle announcement bar"
          />
        </div>
        <input
          value={workspace.announcement}
          onChange={(e) =>
            updateWorkspace((prev) => ({
              ...prev,
              announcement: e.target.value,
            }))
          }
          className={inputCls}
        />
      </AdminCard>

      {/* Main Contact */}
      <AdminCard className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="cnt-address" className={labelCls}>
            Full address
          </label>
          <textarea
            id="cnt-address"
            rows={2}
            value={workspace.contact.address}
            onChange={(e) => setContactField("address", e.target.value)}
            className={`${textareaCls} mt-1`}
          />
        </div>
        <div>
          <label htmlFor="cnt-phone1" className={labelCls}>
            Primary phone
          </label>
          <input
            id="cnt-phone1"
            value={workspace.contact.primaryPhone}
            onChange={(e) => setContactField("primaryPhone", e.target.value)}
            className={`${inputCls} mt-1`}
          />
        </div>
        <div>
          <label htmlFor="cnt-wa" className={labelCls}>
            WhatsApp number (with country code)
          </label>
          <input
            id="cnt-wa"
            value={workspace.contact.whatsappNumber}
            onChange={(e) => setContactField("whatsappNumber", e.target.value)}
            className={`${inputCls} mt-1`}
          />
        </div>
        <div>
          <label htmlFor="cnt-email" className={labelCls}>
            Public email
          </label>
          <input
            id="cnt-email"
            type="email"
            value={workspace.contact.email}
            onChange={(e) => setContactField("email", e.target.value)}
            className={`${inputCls} mt-1`}
          />
        </div>
        <div>
          <label htmlFor="cnt-phone2" className={labelCls}>
            Secondary phone (optional)
          </label>
          <input
            id="cnt-phone2"
            value={workspace.contact.secondaryPhone}
            onChange={(e) => setContactField("secondaryPhone", e.target.value)}
            className={`${inputCls} mt-1`}
          />
        </div>
        <div>
          <label htmlFor="cnt-ig" className={labelCls}>
            Instagram URL
          </label>
          <input
            id="cnt-ig"
            value={workspace.contact.instagram}
            onChange={(e) => setContactField("instagram", e.target.value)}
            className={`${inputCls} mt-1`}
          />
        </div>
        <div>
          <label htmlFor="cnt-fb" className={labelCls}>
            Facebook URL
          </label>
          <input
            id="cnt-fb"
            value={workspace.contact.facebook}
            onChange={(e) => setContactField("facebook", e.target.value)}
            className={`${inputCls} mt-1`}
          />
        </div>
      </AdminCard>

      {/* Branches */}
      <AdminCard className="p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-[16px] font-bold text-[var(--adm-text)] [font-family:var(--adm-heading-font)]">
              Branch locations ({workspace.branches.length})
            </h2>
            <p className="text-[12px] text-[var(--adm-muted)]">
              {canAddBranches
                ? "Show multiple outlets clearly on your Contact section."
                : "Extra branches are included on Pro and Super plans."}
            </p>
          </div>
        </div>

        <div className="mb-4 flex flex-col gap-2.5">
          {workspace.branches.map((br) => (
            <div
              key={br.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-bg)] px-4 py-3"
            >
              <div>
                <p className="text-[13.5px] font-semibold text-[var(--adm-text)]">
                  {br.name}
                </p>
                <p className="text-[12px] text-[var(--adm-muted)]">
                  {br.address} · {br.phone}
                </p>
              </div>
              {workspace.branches.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    updateWorkspace(
                      (prev) => ({
                        ...prev,
                        branches: prev.branches.filter((b) => b.id !== br.id),
                      }),
                      "Branch removed"
                    )
                  }
                  className="cursor-pointer text-[12px] font-medium text-[var(--adm-danger-text)]"
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>

        {canAddBranches && (
          <form
            onSubmit={handleAddBranch}
            className="grid grid-cols-1 gap-3 border-t border-[var(--adm-border)] pt-4 sm:grid-cols-3"
          >
            <input
              placeholder="Branch name"
              required
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              className={inputCls}
            />
            <input
              placeholder="Address"
              required
              value={branchAddress}
              onChange={(e) => setBranchAddress(e.target.value)}
              className={inputCls}
            />
            <div className="flex gap-2">
              <input
                placeholder="Phone"
                value={branchPhone}
                onChange={(e) => setBranchPhone(e.target.value)}
                className={inputCls}
              />
              <AdminButton type="submit">Add</AdminButton>
            </div>
          </form>
        )}
      </AdminCard>
    </div>
  );
}

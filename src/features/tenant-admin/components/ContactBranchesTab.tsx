"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { useTenantAdmin } from "../context/TenantAdminContext";
import type { TenantBranch } from "../types";
import {
  AdminButton,
  AdminCard,
  AdminSwitch,
  ConfirmDialog,
  SectionHeader,
  StatusPill,
  UnsavedBar,
  inputCls,
  labelCls,
  textareaCls,
} from "./ui";

export function ContactBranchesTab() {
  const {
    workspace,
    tenantApi,
    patchWorkspace,
    canManageSection,
    hasFeature,
    showToast,
  } = useTenantAdmin();

  const canAnnouncement = canManageSection("announcement");
  const canAddBranches = hasFeature("extra_branches");

  const primaryBranch =
    workspace?.branches.find((b) => b.isPrimary) ??
    workspace?.branches[0] ??
    null;

  const [businessName, setBusinessName] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [announcementEnabled, setAnnouncementEnabled] = useState(false);

  const [address, setAddress] = useState("");
  const [primaryPhone, setPrimaryPhone] = useState("");
  const [secondaryPhone, setSecondaryPhone] = useState("");
  const [email, setEmail] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [hours, setHours] = useState("");
  const [orderCutoffNote, setOrderCutoffNote] = useState("");
  const [mapUrl, setMapUrl] = useState("");
  const [instagram, setInstagram] = useState("");
  const [facebook, setFacebook] = useState("");
  const [youtube, setYoutube] = useState("");

  const [savingMain, setSavingMain] = useState(false);
  const [savingAnnouncement, setSavingAnnouncement] = useState(false);

  const [branchName, setBranchName] = useState("");
  const [branchAddress, setBranchAddress] = useState("");
  const [branchPhone, setBranchPhone] = useState("");
  const [branchHours, setBranchHours] = useState("");
  const [savingBranch, setSavingBranch] = useState(false);
  const [busyBranchId, setBusyBranchId] = useState<string | null>(null);
  const [confirmBranch, setConfirmBranch] = useState<TenantBranch | null>(null);

  const hydrateFromWorkspace = useCallback(() => {
    if (!workspace) return;
    setBusinessName(workspace.businessName);
    setSeoDescription(workspace.seoDescription ?? "");
    setAnnouncement(workspace.announcement);
    setAnnouncementEnabled(workspace.announcementEnabled);

    setAddress(primaryBranch?.address ?? workspace.contact.address);
    setPrimaryPhone(primaryBranch?.phone ?? workspace.contact.primaryPhone);
    setSecondaryPhone(
      primaryBranch?.secondaryPhone ?? workspace.contact.secondaryPhone
    );
    setEmail(primaryBranch?.email ?? workspace.contact.email);
    setWhatsappNumber(
      primaryBranch?.whatsappNumber ?? workspace.contact.whatsappNumber
    );
    setHours(primaryBranch?.hours ?? "");
    setOrderCutoffNote(
      primaryBranch?.orderCutoffNote ?? workspace.contact.orderCutoffNote
    );
    setMapUrl(primaryBranch?.mapUrl ?? "");
    setInstagram(
      primaryBranch?.socialLinks?.instagram ?? workspace.contact.instagram
    );
    setFacebook(
      primaryBranch?.socialLinks?.facebook ?? workspace.contact.facebook
    );
    setYoutube(
      primaryBranch?.socialLinks?.youtube ?? workspace.contact.youtube
    );
  }, [workspace, primaryBranch]);

  useEffect(() => {
    hydrateFromWorkspace();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspace?.id, primaryBranch?.id]);

  if (!workspace) return null;

  const isDirty =
    businessName.trim() !== workspace.businessName.trim() ||
    seoDescription.trim() !== (workspace.seoDescription ?? "").trim() ||
    address.trim() !== (primaryBranch?.address ?? workspace.contact.address).trim() ||
    primaryPhone.trim() !==
      (primaryBranch?.phone ?? workspace.contact.primaryPhone).trim() ||
    secondaryPhone.trim() !==
      (primaryBranch?.secondaryPhone ?? workspace.contact.secondaryPhone).trim() ||
    email.trim() !== (primaryBranch?.email ?? workspace.contact.email).trim() ||
    whatsappNumber.trim() !==
      (primaryBranch?.whatsappNumber ?? workspace.contact.whatsappNumber).trim() ||
    hours.trim() !== (primaryBranch?.hours ?? "").trim() ||
    orderCutoffNote.trim() !==
      (primaryBranch?.orderCutoffNote ?? workspace.contact.orderCutoffNote).trim() ||
    mapUrl.trim() !== (primaryBranch?.mapUrl ?? "").trim() ||
    instagram.trim() !==
      (primaryBranch?.socialLinks?.instagram ?? workspace.contact.instagram).trim() ||
    facebook.trim() !==
      (primaryBranch?.socialLinks?.facebook ?? workspace.contact.facebook).trim() ||
    youtube.trim() !==
      (primaryBranch?.socialLinks?.youtube ?? workspace.contact.youtube).trim();

  async function handleSaveAnnouncement(nextEnabled?: boolean) {
    if (!canAnnouncement) return;
    setSavingAnnouncement(true);
    const enabledValue =
      nextEnabled !== undefined ? nextEnabled : announcementEnabled;
    try {
      await tenantApi("/api/tenant/settings", {
        method: "PATCH",
        body: JSON.stringify({
          announcement: announcement.trim(),
          announcementEnabled: enabledValue,
        }),
      });
      setAnnouncementEnabled(enabledValue);
      patchWorkspace((prev) => ({
        ...prev,
        announcement: announcement.trim(),
        announcementEnabled: enabledValue,
      }));
      showToast("Announcement bar saved");
    } catch {
      // Handled
    } finally {
      setSavingAnnouncement(false);
    }
  }

  async function handleSaveMainDetails() {
    setSavingMain(true);
    try {
      await tenantApi("/api/tenant/settings", {
        method: "PATCH",
        body: JSON.stringify({
          businessName: businessName.trim(),
          seo: { description: seoDescription.trim() },
        }),
      });

      const socialLinks: Record<string, string> = {
        instagram: instagram.trim(),
        facebook: facebook.trim(),
        youtube: youtube.trim(),
      };

      const branchPayload = {
        name: primaryBranch?.name || "Main Branch",
        address: address.trim(),
        primaryPhone: primaryPhone.trim(),
        secondaryPhone: secondaryPhone.trim(),
        email: email.trim(),
        whatsappNumber: whatsappNumber.trim(),
        hours: hours.trim(),
        orderCutoffNote: orderCutoffNote.trim(),
        mapUrl: mapUrl.trim() || null,
        socialLinks,
        isPrimary: true,
      };

      let savedBranch: TenantBranch;
      if (primaryBranch?.id) {
        savedBranch = await tenantApi<TenantBranch>(
          `/api/tenant/branches/${primaryBranch.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(branchPayload),
          }
        );
      } else {
        savedBranch = await tenantApi<TenantBranch>("/api/tenant/branches", {
          method: "POST",
          body: JSON.stringify({ ...branchPayload, position: 0 }),
        });
      }

      patchWorkspace((prev) => ({
        ...prev,
        businessName: businessName.trim(),
        seoDescription: seoDescription.trim(),
        primaryBranchId: savedBranch.id,
        contact: {
          address: address.trim(),
          primaryPhone: primaryPhone.trim(),
          secondaryPhone: secondaryPhone.trim(),
          email: email.trim(),
          whatsappNumber: whatsappNumber.trim(),
          orderCutoffNote: orderCutoffNote.trim(),
          instagram: instagram.trim(),
          facebook: facebook.trim(),
          youtube: youtube.trim(),
        },
        branches: primaryBranch?.id
          ? prev.branches.map((b) => (b.id === savedBranch.id ? savedBranch : b))
          : [savedBranch, ...prev.branches],
      }));
      showToast("Contact & business details saved");
    } catch {
      // Handled
    } finally {
      setSavingMain(false);
    }
  }

  async function handleAddBranch(e: FormEvent) {
    e.preventDefault();
    if (!canAddBranches || !branchName.trim() || !branchAddress.trim()) return;
    setSavingBranch(true);
    try {
      const created = await tenantApi<TenantBranch>("/api/tenant/branches", {
        method: "POST",
        body: JSON.stringify({
          name: branchName.trim(),
          address: branchAddress.trim(),
          primaryPhone: branchPhone.trim() || primaryPhone.trim(),
          hours: branchHours.trim() || hours.trim() || "Daily",
          isPrimary: false,
          position: workspace!.branches.length,
        }),
      });
      patchWorkspace((prev) => ({
        ...prev,
        branches: [...prev.branches, created],
      }));
      setBranchName("");
      setBranchAddress("");
      setBranchPhone("");
      setBranchHours("");
      showToast("Branch added");
    } catch {
      // Handled
    } finally {
      setSavingBranch(false);
    }
  }

  async function executeDeleteBranch() {
    if (!confirmBranch || confirmBranch.isPrimary) return;
    const br = confirmBranch;
    setBusyBranchId(br.id);
    try {
      await tenantApi(`/api/tenant/branches/${br.id}`, { method: "DELETE" });
      patchWorkspace((prev) => ({
        ...prev,
        branches: prev.branches.filter((b) => b.id !== br.id),
      }));
      setConfirmBranch(null);
      showToast("Branch removed");
    } catch {
      // Handled
    } finally {
      setBusyBranchId(null);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <SectionHeader
        title="Contact & Hours"
        subtitle="Your business name, WhatsApp number, social links and address update across your entire site."
      />

      {canAnnouncement && (
        <AdminCard className="p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-[14px] font-semibold text-[var(--adm-text)]">
                Top announcement bar
              </h2>
              <p className="text-[12px] text-[var(--adm-muted)]">
                Highlight holiday hours, launches or limited-time offers.
              </p>
            </div>
            <AdminSwitch
              checked={announcementEnabled}
              disabled={savingAnnouncement}
              onChange={() => void handleSaveAnnouncement(!announcementEnabled)}
              label="Toggle announcement bar"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              maxLength={300}
              placeholder="e.g. Pre-order weekend boxes — 10% off till Sunday"
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              className={`${inputCls} min-w-[220px] flex-1`}
            />
            <AdminButton
              variant="secondary"
              disabled={savingAnnouncement}
              onClick={() => void handleSaveAnnouncement()}
            >
              {savingAnnouncement ? "Saving…" : "Save bar"}
            </AdminButton>
          </div>
        </AdminCard>
      )}

      {/* Business Identity & SEO */}
      <AdminCard className="p-5">
        <h2 className="mb-3 text-[14px] font-semibold text-[var(--adm-text)]">
          Business identity
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="biz-name" className={labelCls}>
              Business name
            </label>
            <input
              id="biz-name"
              required
              maxLength={120}
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="seo-desc" className={labelCls}>
              Google search description (SEO)
            </label>
            <input
              id="seo-desc"
              maxLength={240}
              placeholder="One line describing your business"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
        </div>
      </AdminCard>

      {/* Main Contact & Socials */}
      <AdminCard className="p-5">
        <h2 className="mb-3 text-[14px] font-semibold text-[var(--adm-text)]">
          Primary contact, hours &amp; socials
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="cnt-address" className={labelCls}>
              Street address
            </label>
            <textarea
              id="cnt-address"
              rows={2}
              maxLength={500}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={`${textareaCls} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="cnt-phone1" className={labelCls}>
              Primary phone
            </label>
            <input
              id="cnt-phone1"
              maxLength={30}
              value={primaryPhone}
              onChange={(e) => setPrimaryPhone(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="cnt-wa" className={labelCls}>
              WhatsApp number
            </label>
            <input
              id="cnt-wa"
              maxLength={30}
              placeholder="+91 98765 43210"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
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
              maxLength={150}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="cnt-phone2" className={labelCls}>
              Secondary phone (optional)
            </label>
            <input
              id="cnt-phone2"
              maxLength={30}
              value={secondaryPhone}
              onChange={(e) => setSecondaryPhone(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="cnt-hours" className={labelCls}>
              Opening hours summary
            </label>
            <input
              id="cnt-hours"
              maxLength={200}
              placeholder="Daily, 8:00 AM – 9:00 PM"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="cnt-cutoff" className={labelCls}>
              Order / booking note (optional)
            </label>
            <input
              id="cnt-cutoff"
              maxLength={300}
              placeholder="e.g. Pre-order custom items 24h ahead"
              value={orderCutoffNote}
              onChange={(e) => setOrderCutoffNote(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cnt-map" className={labelCls}>
              Google Maps URL (optional)
            </label>
            <input
              id="cnt-map"
              placeholder="https://maps.google.com/..."
              value={mapUrl}
              onChange={(e) => setMapUrl(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="cnt-ig" className={labelCls}>
              Instagram URL
            </label>
            <input
              id="cnt-ig"
              placeholder="https://instagram.com/..."
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
          <div>
            <label htmlFor="cnt-fb" className={labelCls}>
              Facebook URL
            </label>
            <input
              id="cnt-fb"
              placeholder="https://facebook.com/..."
              value={facebook}
              onChange={(e) => setFacebook(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cnt-yt" className={labelCls}>
              YouTube channel URL
            </label>
            <input
              id="cnt-yt"
              placeholder="https://youtube.com/@..."
              value={youtube}
              onChange={(e) => setYoutube(e.target.value)}
              className={`${inputCls} mt-1`}
            />
          </div>
        </div>
      </AdminCard>

      {/* Branches */}
      <AdminCard className="p-5">
        <div className="mb-3">
          <h2 className="text-[14px] font-semibold text-[var(--adm-text)]">
            Branch locations ({workspace.branches.length})
          </h2>
          <p className="text-[12px] text-[var(--adm-muted)]">
            {canAddBranches
              ? "Add additional outlets to show them in your Contact section."
              : "Extra branches are included on Pro and Super plans."}
          </p>
        </div>

        <ul className="mb-4 divide-y divide-[var(--adm-border-subtle)] rounded-[var(--adm-radius)] border border-[var(--adm-border)]">
          {workspace.branches.map((br) => (
            <li
              key={br.id}
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-semibold text-[var(--adm-text)]">
                    {br.name}
                  </span>
                  {br.isPrimary && <StatusPill tone="accent">Primary</StatusPill>}
                </div>
                <p className="text-[12px] text-[var(--adm-muted)]">
                  {br.address}
                  {br.phone ? ` · ${br.phone}` : ""}
                  {br.hours ? ` · ${br.hours}` : ""}
                </p>
              </div>
              {!br.isPrimary && workspace.branches.length > 1 && (
                <AdminButton
                  variant="ghost"
                  size="sm"
                  disabled={busyBranchId === br.id}
                  className="text-[var(--adm-danger-text)]"
                  onClick={() => setConfirmBranch(br)}
                >
                  Remove
                </AdminButton>
              )}
            </li>
          ))}
        </ul>

        {canAddBranches && (
          <form
            onSubmit={(e) => void handleAddBranch(e)}
            className="grid grid-cols-1 gap-3 border-t border-[var(--adm-border-subtle)] pt-4 sm:grid-cols-2"
          >
            <input
              placeholder="Branch name"
              required
              maxLength={120}
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              className={inputCls}
            />
            <input
              placeholder="Phone (optional)"
              maxLength={30}
              value={branchPhone}
              onChange={(e) => setBranchPhone(e.target.value)}
              className={inputCls}
            />
            <input
              placeholder="Full address"
              required
              maxLength={500}
              value={branchAddress}
              onChange={(e) => setBranchAddress(e.target.value)}
              className={inputCls}
            />
            <div className="flex gap-2">
              <input
                placeholder="Hours (e.g. Daily 9–9)"
                maxLength={200}
                value={branchHours}
                onChange={(e) => setBranchHours(e.target.value)}
                className={inputCls}
              />
              <AdminButton type="submit" disabled={savingBranch}>
                {savingBranch ? "Adding…" : "Add"}
              </AdminButton>
            </div>
          </form>
        )}
      </AdminCard>

      {/* Sticky dirty-state save bar */}
      <UnsavedBar
        dirty={isDirty}
        saving={savingMain}
        onDiscard={hydrateFromWorkspace}
        onSave={() => void handleSaveMainDetails()}
      />

      <ConfirmDialog
        open={Boolean(confirmBranch)}
        title="Remove branch location?"
        description={`"${confirmBranch?.name ?? ""}" will be removed from your Contact section.`}
        confirmLabel="Remove branch"
        busy={busyBranchId === confirmBranch?.id}
        onCancel={() => setConfirmBranch(null)}
        onConfirm={() => void executeDeleteBranch()}
      />
    </div>
  );
}

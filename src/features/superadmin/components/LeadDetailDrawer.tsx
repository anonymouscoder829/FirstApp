"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { getThemePreviewPath } from "@/lib/preview";
import { getBusinessTypeLabel, isRegisteredBusinessType } from "@/config/business-types";
import { getTemplate } from "@/templates";
import type { BusinessCategory } from "@/types/template";
import { useSuperadmin } from "../context/SuperadminContext";
import { formatRelativeTime, formatShortDate } from "../lib/format";
import type { DemoLead, LeadStatus } from "../types";
import { ConfirmActionModal } from "./ConfirmActionModal";
import { LeadStatusBadge, PlanTierBadge } from "./StatusBadge";
import { UnsavedChangesBar, type PendingChangeItem } from "./UnsavedChangesBar";

interface LeadDetailDrawerProps {
  lead: DemoLead;
  onClose: () => void;
  onConvertToTenant: (lead: DemoLead) => void;
  onInspectTenant: (tenantId: string) => void;
}

const STATUS_OPTIONS: Array<{ id: LeadStatus; label: string }> = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "converted", label: "Converted" },
  { id: "closed", label: "Closed" },
];

function normalizeWhatsAppDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

function parseThemeKey(
  raw: string | null
): { category: BusinessCategory; slug: string } | null {
  if (!raw || !raw.includes("/")) return null;
  const [cat, slug] = raw.split("/");
  if (isRegisteredBusinessType(cat) && slug) {
    return { category: cat, slug };
  }
  return null;
}

export function LeadDetailDrawer({
  lead,
  onClose,
  onConvertToTenant,
  onInspectTenant,
}: LeadDetailDrawerProps) {
  const { isSuperuser, updateLead, deleteLead } = useSuperadmin();

  const [statusDraft, setStatusDraft] = useState<LeadStatus>(lead.status);
  const [notesDraft, setNotesDraft] = useState(lead.notes);
  const [followUpDraft, setFollowUpDraft] = useState(lead.followUpOn ?? "");
  const [saving, setSaving] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setStatusDraft(lead.status);
    setNotesDraft(lead.notes);
    setFollowUpDraft(lead.followUpOn ?? "");
  }, [lead.id, lead.status, lead.notes, lead.followUpOn]);

  const pendingChanges: PendingChangeItem[] = [];
  if (statusDraft !== lead.status) {
    pendingChanges.push({
      id: "status",
      label: "Lead status",
      from: lead.status,
      to: statusDraft,
    });
  }
  if (followUpDraft !== (lead.followUpOn ?? "")) {
    pendingChanges.push({
      id: "followUp",
      label: "Follow-up date",
      from: lead.followUpOn || "none",
      to: followUpDraft || "cleared",
    });
  }
  if (notesDraft !== lead.notes) {
    pendingChanges.push({
      id: "notes",
      label: "Call notes",
      from: lead.notes ? "updated" : "empty",
      to: notesDraft ? "modified" : "cleared",
    });
  }
  const isDirty = pendingChanges.length > 0;

  function requestClose() {
    if (isDirty) setConfirmDiscardOpen(true);
    else onClose();
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !confirmDeleteOpen && !confirmDiscardOpen) {
        if (isDirty) setConfirmDiscardOpen(true);
        else onClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, isDirty, confirmDeleteOpen, confirmDiscardOpen]);

  const parsedTheme = parseThemeKey(lead.selectedThemeKey);
  const themeTemplate = parsedTheme
    ? getTemplate(parsedTheme.category, parsedTheme.slug)
    : null;
  const businessLabel = getBusinessTypeLabel(lead.businessTypeKey);

  const waDigits = normalizeWhatsAppDigits(lead.phone);
  const waMessage = encodeURIComponent(
    `Hi ${lead.name}, thanks for requesting a website demo${lead.businessName ? ` for ${lead.businessName}` : ""}${themeTemplate ? ` (${themeTemplate.name} theme)` : ""}. When is a good time for a quick 5-minute call?`
  );

  async function handleCopyPhone() {
    try {
      await navigator.clipboard.writeText(lead.phone);
      setCopiedPhone(true);
      window.setTimeout(() => setCopiedPhone(false), 1800);
    } catch {
      window.prompt("Copy phone number:", lead.phone);
    }
  }

  async function handleSaveDetails() {
    if (!isDirty || saving) return;
    setSaving(true);
    try {
      await updateLead(lead.id, {
        status: statusDraft !== lead.status ? statusDraft : undefined,
        notes: notesDraft !== lead.notes ? notesDraft.trim() : undefined,
        followUpOn:
          followUpDraft !== (lead.followUpOn ?? "")
            ? followUpDraft || null
            : undefined,
      });
    } finally {
      setSaving(false);
    }
  }

  async function executeDelete() {
    setDeleting(true);
    try {
      const ok = await deleteLead(lead.id);
      if (ok) {
        setConfirmDeleteOpen(false);
        onClose();
      }
    } finally {
      setDeleting(false);
    }
  }

  const displayTitle = lead.businessName || lead.name;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[1px]"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${displayTitle} lead details`}
        className="flex h-full w-full max-w-[500px] flex-col border-l border-[#e5e7eb] bg-white shadow-[-16px_0_48px_rgba(0,0,0,0.12)]"
      >
        {/* Header */}
        <div className="border-b border-[#eceef2] px-6 pb-4 pt-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3.5">
              <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#111827] text-[15px] font-semibold text-white">
                {displayTitle.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-[18px] font-semibold tracking-[-0.02em] text-[#111827]">
                  {displayTitle}
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#6b7280]">
                  {lead.businessName ? `${lead.name} · ` : ""}
                  Requested {formatRelativeTime(lead.createdAt)}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <LeadStatusBadge status={lead.status} />
                  {lead.selectedPlanTier && (
                    <>
                      <span className="text-[#d1d5db]">·</span>
                      <PlanTierBadge tier={lead.selectedPlanTier} />
                    </>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={requestClose}
              aria-label="Close lead drawer"
              className="cursor-pointer rounded-md p-1.5 text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827]"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>

          {/* One-click outreach bar */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <a
              href={`tel:${lead.phone.replace(/\s+/g, "")}`}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#111827] px-3 text-[12.5px] font-medium text-white transition-colors hover:bg-[#1f2937]"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              Call
            </a>
            <a
              href={`https://wa.me/${waDigits}?text=${waMessage}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#abefc6] bg-[#ecfdf3] px-3 text-[12.5px] font-medium text-[#067647] transition-colors hover:bg-[#d1fae5]"
            >
              WhatsApp ↗
            </a>
            <button
              type="button"
              onClick={handleCopyPhone}
              className="inline-flex h-8 cursor-pointer items-center rounded-md border border-[#d1d5db] bg-white px-3 text-[12.5px] font-medium text-[#111827] transition-colors hover:bg-[#f3f4f6]"
            >
              {copiedPhone ? "Copied" : "Copy number"}
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-5">
          {/* Request details */}
          <section>
            <h3 className="mb-2 text-[12px] font-semibold text-[#111827]">
              Request details
            </h3>
            <dl className="divide-y divide-[#f1f3f5] rounded-lg border border-[#e6e8ec] text-[13px]">
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="text-[#6b7280]">Contact name</dt>
                <dd className="font-medium text-[#111827]">{lead.name}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="text-[#6b7280]">Phone / WhatsApp</dt>
                <dd className="font-mono text-[12.5px] text-[#111827]">
                  {lead.phone}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="text-[#6b7280]">Business type</dt>
                <dd className="text-[#111827]">{businessLabel}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="text-[#6b7280]">Selected theme</dt>
                <dd className="flex items-center gap-2">
                  {themeTemplate && parsedTheme ? (
                    <>
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-black/15"
                        style={{ backgroundColor: themeTemplate.colors.accent }}
                        aria-hidden="true"
                      />
                      <a
                        href={getThemePreviewPath(
                          parsedTheme.category,
                          parsedTheme.slug
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-[#111827] hover:underline"
                      >
                        {themeTemplate.name} ↗
                      </a>
                    </>
                  ) : (
                    <span className="text-[#868c98]">Not specified</span>
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="text-[#6b7280]">Source</dt>
                <dd className="text-[#111827]">
                  {lead.source === "chatbot" ? "Landing page assistant" : "Book a demo form"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                <dt className="text-[#6b7280]">Submitted on</dt>
                <dd className="tabular-nums text-[#374151]">
                  {formatShortDate(lead.createdAt)}
                </dd>
              </div>
              {lead.chatSummary && (
                <div className="px-4 py-2.5">
                  <dt className="mb-1 text-[11.5px] text-[#6b7280]">
                    Topics asked in assistant
                  </dt>
                  <dd className="text-[12.5px] leading-relaxed text-[#374151]">
                    {lead.chatSummary}
                  </dd>
                </div>
              )}
              {lead.handledByName && (
                <div className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <dt className="text-[#6b7280]">Last updated by</dt>
                  <dd className="text-[#374151]">{lead.handledByName}</dd>
                </div>
              )}
              {lead.convertedTenantId && (
                <div className="flex items-center justify-between gap-3 bg-[#f8f9fb] px-4 py-2.5">
                  <dt className="text-[#6b7280]">Provisioned tenant</dt>
                  <dd>
                    <button
                      type="button"
                      onClick={() => onInspectTenant(lead.convertedTenantId!)}
                      className="cursor-pointer font-medium text-[#067647] hover:underline"
                    >
                      Open tenant →
                    </button>
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {/* Status pipeline (staged into draft until Save) */}
          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-[#111827]">
                Lead status
              </span>
              {statusDraft !== lead.status && (
                <span className="rounded bg-[#fffbeb] px-1.5 py-[1px] text-[10px] font-semibold text-[#92400e]">
                  Pending
                </span>
              )}
            </div>
            <div
              className={cn(
                "grid grid-cols-4 gap-1 rounded-lg border p-1 transition-colors",
                statusDraft !== lead.status
                  ? "border-[#f59e0b]/60 bg-[#fffbeb]/60"
                  : "border-[#e5e7eb] bg-[#f8f9fb]"
              )}
            >
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={saving}
                  onClick={() => setStatusDraft(opt.id)}
                  className={cn(
                    "h-8 cursor-pointer rounded-md text-[12px] font-medium transition-colors disabled:opacity-60",
                    statusDraft === opt.id
                      ? "bg-white text-[#111827] shadow-xs"
                      : "text-[#6b7280] hover:text-[#111827]"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          {/* Follow-up date & call notes */}
          <section className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="lead-followup"
                  className="text-[12px] font-semibold text-[#111827]"
                >
                  Next follow-up date
                </label>
                {followUpDraft && (
                  <button
                    type="button"
                    onClick={() => setFollowUpDraft("")}
                    className="cursor-pointer text-[11.5px] font-medium text-[#6b7280] hover:text-[#111827]"
                  >
                    Clear
                  </button>
                )}
              </div>
              <input
                id="lead-followup"
                type="date"
                value={followUpDraft}
                onChange={(e) => setFollowUpDraft(e.target.value)}
                className="h-9 rounded-md border border-[#d1d5db] px-3 text-[13px] text-[#111827] outline-none focus:border-[#111827]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="lead-notes"
                className="text-[12px] font-semibold text-[#111827]"
              >
                Call notes
              </label>
              <textarea
                id="lead-notes"
                rows={4}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Record call summary, budget, preferred launch date, or objections…"
                className={cn(
                  "rounded-lg border p-3 text-[13px] text-[#111827] placeholder-[#9ca3af] outline-none focus:border-[#111827]",
                  notesDraft !== lead.notes
                    ? "border-[#f59e0b]/60 bg-[#fffbeb]/40"
                    : "border-[#d1d5db]"
                )}
              />
            </div>
          </section>

          {/* Delete spam action */}
          {isSuperuser && (
            <div className="mt-auto border-t border-[#f1f3f5] pt-4">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(true)}
                className="cursor-pointer text-[12px] font-medium text-[#b42318] hover:underline"
              >
                Delete lead permanently
              </button>
            </div>
          )}
        </div>

        {/* Unified sticky unsaved changes bar */}
        <UnsavedChangesBar
          variant="drawer"
          changes={pendingChanges}
          saving={saving}
          onDiscard={() => {
            setStatusDraft(lead.status);
            setNotesDraft(lead.notes);
            setFollowUpDraft(lead.followUpOn ?? "");
          }}
          onSave={() => void handleSaveDetails()}
        />

        {/* Footer CTA: Convert to tenant */}
        {isSuperuser && !lead.convertedTenantId && (
          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#eceef2] bg-[#fafbfc] px-6 py-3.5">
            <p className="text-[12px] text-[#6b7280]">
              Ready to onboard this business?
            </p>
            <button
              type="button"
              onClick={() => onConvertToTenant(lead)}
              className="h-9 cursor-pointer rounded-md bg-[#111827] px-4 text-[13px] font-medium text-white hover:bg-[#1f2937]"
            >
              Convert to tenant →
            </button>
          </div>
        )}
      </div>

      <ConfirmActionModal
        open={confirmDeleteOpen}
        title="Delete lead permanently?"
        description={`This deletes the demo request from ${lead.name}. This cannot be undone.`}
        confirmLabel="Delete lead"
        busy={deleting}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={() => void executeDelete()}
      />

      <ConfirmActionModal
        open={confirmDiscardOpen}
        title="Discard unsaved changes?"
        description="You have unsaved edits for this lead. Leaving now will discard them."
        confirmLabel="Discard & close"
        cancelLabel="Keep editing"
        onCancel={() => setConfirmDiscardOpen(false)}
        onConfirm={() => {
          setConfirmDiscardOpen(false);
          onClose();
        }}
      />
    </div>
  );
}

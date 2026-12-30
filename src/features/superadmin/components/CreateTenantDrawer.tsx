"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { isRegisteredBusinessType } from "@/config/business-types";
import { ApiClientError, apiRequest } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { getThemePreviewPath } from "@/lib/preview";
import {
  categoryLabels,
  categoryOrder,
  getTemplate,
  templatesByCategory,
} from "@/templates";
import type { BusinessCategory } from "@/types/template";
import { useSuperadmin } from "../context/SuperadminContext";
import {
  buildWhatsAppWelcomeMessage,
  validatePassword,
} from "../lib/credentials";
import { formatShortDate } from "../lib/format";
import {
  getTenantUrls,
  PRIMARY_DOMAIN,
  sanitizeDomainInput,
  suggestDomainFromBusinessName,
  validateSubdomain,
  type SubdomainValidationResult,
} from "../lib/subdomain";
import type { DemoLead, PlanTier, TenantRecord } from "../types";

interface CreateTenantDrawerProps {
  onClose: () => void;
  onViewCreatedTenant: (tenant: TenantRecord) => void;
  initialLead?: DemoLead | null;
}

interface CreatedResult {
  tenant: TenantRecord;
  /** Shown once in memory only — never persisted to localStorage. */
  oneTimePassword: string;
}

function futureDateStr(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function CopyIconButton({
  value,
  label,
}: {
  value: string;
  label: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt(`Copy ${label}:`, value);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${label}`}
      className={cn(
        "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border px-2 text-[11.5px] font-medium transition-colors",
        copied
          ? "border-[#abefc6] bg-[#ecfdf3] text-[#067647]"
          : "border-[#e5e7eb] bg-white text-[#525866] hover:bg-[#f3f4f6] hover:text-[#111827]"
      )}
    >
      {copied ? (
        <>
          <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <span>Copied</span>
        </>
      ) : (
        <>
          <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
          </svg>
          <span>Copy</span>
        </>
      )}
    </button>
  );
}

export function CreateTenantDrawer({
  onClose,
  onViewCreatedTenant,
  initialLead,
}: CreateTenantDrawerProps) {
  const { state, createTenant, updateLead } = useSuperadmin();

  const existingSubdomains = useMemo(
    () => state.tenants.map((t) => t.subdomain),
    [state.tenants]
  );

  const parsedInitialType: BusinessCategory = isRegisteredBusinessType(
    initialLead?.businessTypeKey
  )
    ? initialLead!.businessTypeKey
    : categoryOrder[0];

  const parsedInitialTheme = (() => {
    if (initialLead?.selectedThemeKey?.includes("/")) {
      const [cat, slug] = initialLead.selectedThemeKey.split("/");
      if (
        cat === parsedInitialType &&
        templatesByCategory[parsedInitialType].some((t) => t.slug === slug)
      ) {
        return slug;
      }
    }
    return templatesByCategory[parsedInitialType][0].slug;
  })();

  // Split Business name (display) & Domain name (subdomain slug)
  const [businessName, setBusinessName] = useState(
    initialLead?.businessName ?? ""
  );
  const [domainName, setDomainName] = useState(() =>
    initialLead?.businessName
      ? suggestDomainFromBusinessName(initialLead.businessName)
      : ""
  );
  const [domainEditedManually, setDomainEditedManually] = useState(false);

  // Owner contact
  const [ownerName, setOwnerName] = useState(initialLead?.name ?? "");
  const [ownerPhone, setOwnerPhone] = useState(initialLead?.phone ?? "");

  // Tenant admin login credentials
  const [ownerEmail, setOwnerEmail] = useState("");
  const [credentialMode, setCredentialMode] = useState<"auto" | "manual">(
    "auto"
  );
  const [manualPassword, setManualPassword] = useState("");
  const [showManualPassword, setShowManualPassword] = useState(false);

  // Business Type, Theme, Plan & Lifecycle
  const [businessType, setBusinessType] =
    useState<BusinessCategory>(parsedInitialType);
  const [themeSlug, setThemeSlug] = useState<string>(parsedInitialTheme);
  const [planTier, setPlanTier] = useState<PlanTier>(
    initialLead?.selectedPlanTier ?? "pro"
  );
  const [status, setStatus] = useState<"trial" | "active">("trial");
  const [expiryDate, setExpiryDate] = useState<string>(() => futureDateStr(14));
  const [internalNotes, setInternalNotes] = useState("");

  // Validation / submission state
  const [checkingDomain, setCheckingDomain] = useState(false);
  const [serverDomainResult, setServerDomainResult] =
    useState<SubdomainValidationResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedResult | null>(null);
  const [savedConfirmed, setSavedConfirmed] = useState(false);
  const [whatsAppCopied, setWhatsAppCopied] = useState(false);
  const [showMessagePreview, setShowMessagePreview] = useState(false);

  const businessNameRef = useRef<HTMLInputElement | null>(null);

  const isDirty = Boolean(
    businessName.trim() ||
      domainName.trim() ||
      ownerName.trim() ||
      ownerEmail.trim() ||
      ownerPhone.trim() ||
      manualPassword ||
      internalNotes.trim()
  );

  useEffect(() => {
    businessNameRef.current?.focus();
  }, []);

  function requestClose() {
    if (created) {
      if (!savedConfirmed) {
        const proceed = window.confirm(
          "Close without confirming you saved the temporary password? It will not be shown again."
        );
        if (!proceed) return;
      }
      onClose();
      return;
    }

    if (isDirty) {
      const proceed = window.confirm("Discard unsaved tenant details?");
      if (!proceed) return;
    }
    onClose();
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        requestClose();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    const clean = domainName.trim().toLowerCase();
    if (!clean) {
      setCheckingDomain(false);
      setServerDomainResult(null);
      return;
    }

    const localCheck = validateSubdomain(clean, existingSubdomains);
    if (localCheck.status !== "available") {
      setCheckingDomain(false);
      setServerDomainResult(localCheck);
      return;
    }

    let cancelled = false;
    setCheckingDomain(true);
    const timer = window.setTimeout(async () => {
      try {
        const res = await apiRequest<{
          slug: string;
          status: SubdomainValidationResult["status"];
          message: string;
        }>(`/api/admin/subdomains/check?slug=${encodeURIComponent(clean)}`);
        if (!cancelled) {
          setServerDomainResult({
            status: res.data.status,
            message: res.data.message,
          });
        }
      } catch {
        if (!cancelled) {
          setServerDomainResult(localCheck);
        }
      } finally {
        if (!cancelled) setCheckingDomain(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [domainName, existingSubdomains]);

  const domainValidation = useMemo(
    () =>
      serverDomainResult ?? validateSubdomain(domainName, existingSubdomains),
    [domainName, existingSubdomains, serverDomainResult]
  );

  const availableThemes = templatesByCategory[businessType];
  const tierFeaturesEnabled = useMemo(
    () =>
      state.features.filter((f) =>
        Boolean(state.tierFeatures[planTier]?.[f.key])
      ),
    [planTier, state.features, state.tierFeatures]
  );

  const previewUrls = domainName.trim() ? getTenantUrls(domainName) : null;

  function handleBusinessNameChange(value: string) {
    setBusinessName(value);
    if (!domainEditedManually) {
      setDomainName(suggestDomainFromBusinessName(value));
    }
    if (formError) setFormError(null);
  }

  function handleDomainChange(value: string) {
    setDomainEditedManually(true);
    setDomainName(sanitizeDomainInput(value));
    if (formError) setFormError(null);
  }

  function handleSuggestDomain() {
    setDomainName(suggestDomainFromBusinessName(businessName));
    setDomainEditedManually(true);
    if (formError) setFormError(null);
  }

  function handleBusinessTypeChange(nextType: BusinessCategory) {
    setBusinessType(nextType);
    const firstTheme = templatesByCategory[nextType][0];
    if (firstTheme) {
      setThemeSlug(firstTheme.slug);
    }
  }

  function handleStatusChange(nextStatus: "trial" | "active") {
    setStatus(nextStatus);
    setExpiryDate(futureDateStr(nextStatus === "trial" ? 14 : 30));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);

    if (!businessName.trim()) {
      setFormError("Enter the business display name.");
      return;
    }

    if (domainValidation.status !== "available") {
      setFormError(
        domainValidation.message || "Enter a valid, available domain name."
      );
      return;
    }

    if (!ownerName.trim()) {
      setFormError("Enter the owner's full name.");
      return;
    }

    if (!ownerPhone.trim()) {
      setFormError("Enter the owner's phone or WhatsApp number.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ownerEmail.trim())) {
      setFormError("Enter a valid admin email ID.");
      return;
    }

    if (credentialMode === "manual") {
      const pwErr = validatePassword(manualPassword);
      if (pwErr) {
        setFormError(pwErr);
        return;
      }
    }

    if (!expiryDate) {
      setFormError("Choose a valid expiry date.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await createTenant({
        businessName: businessName.trim(),
        subdomain: domainName.trim().toLowerCase(),
        ownerName: ownerName.trim(),
        ownerEmail: ownerEmail.trim().toLowerCase(),
        ownerPhone: ownerPhone.trim(),
        businessType,
        themeSlug,
        planTier,
        status,
        expiryDate,
        internalNotes,
        credentialMode,
        manualPassword: credentialMode === "manual" ? manualPassword : null,
      });

      setCreated({
        tenant: result.tenant,
        oneTimePassword: result.credentials.temporaryPassword,
      });

      if (initialLead) {
        void updateLead(initialLead.id, {
          status: "converted",
          convertedTenantId: result.tenant.id,
        });
      }
    } catch (err) {
      setFormError(
        err instanceof ApiClientError
          ? err.message
          : "Failed to provision tenant. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyWhatsApp(welcomeMsg: string) {
    try {
      await navigator.clipboard.writeText(welcomeMsg);
      setWhatsAppCopied(true);
      setSavedConfirmed(true);
      window.setTimeout(() => setWhatsAppCopied(false), 2200);
    } catch {
      window.prompt("Copy WhatsApp welcome message:", welcomeMsg);
    }
  }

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
        aria-labelledby="create-tenant-title"
        className="flex h-full w-full max-w-[560px] flex-col border-l border-[#e5e7eb] bg-white shadow-[-16px_0_48px_rgba(0,0,0,0.14)]"
      >
        {/* POST-CREATION SUCCESS & CREDENTIALS SCREEN */}
        {created ? (
          (() => {
            const urls = getTenantUrls(created.tenant.subdomain);
            const tpl = getTemplate(
              created.tenant.businessType,
              created.tenant.themeSlug
            );
            const welcomeMessage = buildWhatsAppWelcomeMessage({
              businessName: created.tenant.businessName,
              ownerName: created.tenant.ownerName,
              productionUrl: urls.productionUrl,
              adminUrl: urls.adminUrl,
              email: created.tenant.ownerEmail,
              password: created.oneTimePassword,
            });

            return (
              <>
                <div className="flex shrink-0 items-center justify-between border-b border-[#eceef2] px-6 py-4">
                  <span
                    id="create-tenant-title"
                    className="text-[13px] font-medium text-[#6b7280]"
                  >
                    Tenant provisioned
                  </span>
                  <button
                    type="button"
                    onClick={requestClose}
                    aria-label="Close drawer"
                    className="cursor-pointer rounded-md p-1.5 text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827]"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M18 6 6 18" />
                      <path d="m6 6 12 12" />
                    </svg>
                  </button>
                </div>

                <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-6">
                  {/* Success header */}
                  <div className="flex items-start gap-3.5">
                    <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ecfdf3] text-[#067647]">
                      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-[#111827]">
                        {created.tenant.businessName} is ready
                      </h3>
                      <p className="mt-1 text-[13px] text-[#6b7280]">
                        {categoryLabels[created.tenant.businessType]} ·{" "}
                        {tpl?.name ?? created.tenant.themeSlug} ·{" "}
                        <span className="capitalize">
                          {created.tenant.planTier}
                        </span>{" "}
                        ·{" "}
                        <span className="capitalize">
                          {created.tenant.status}
                        </span>{" "}
                        until{" "}
                        {formatShortDate(
                          created.tenant.billing.subscriptionEndsOn
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Primary action: Share welcome message */}
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyWhatsApp(welcomeMessage)}
                      className={cn(
                        "inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-[13.5px] font-medium transition-colors",
                        whatsAppCopied
                          ? "bg-[#067647] text-white"
                          : "bg-[#111827] text-white hover:bg-[#1f2937]"
                      )}
                    >
                      {whatsAppCopied ? (
                        <>
                          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M20 6 9 17l-5-5" />
                          </svg>
                          Welcome message copied
                        </>
                      ) : (
                        <>
                          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                          </svg>
                          Copy WhatsApp welcome message
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowMessagePreview((p) => !p)}
                      className="w-fit cursor-pointer self-center text-[12px] font-medium text-[#6b7280] hover:text-[#111827]"
                    >
                      {showMessagePreview
                        ? "Hide message preview"
                        : "Preview message text"}
                    </button>

                    {showMessagePreview && (
                      <pre className="whitespace-pre-wrap rounded-lg border border-[#e5e7eb] bg-[#f8f9fb] p-3.5 font-sans text-[12.5px] leading-relaxed text-[#374151]">
                        {welcomeMessage}
                      </pre>
                    )}
                  </div>

                  {/* Site links group */}
                  <div>
                    <p className="mb-2 text-[11.5px] font-medium text-[#6b7280]">
                      Tenant links
                    </p>
                    <div className="divide-y divide-[#f1f3f5] rounded-lg border border-[#e5e7eb] bg-white">
                      <div className="flex items-center justify-between gap-3 px-4 py-3">
                        <div className="min-w-0">
                          <p className="text-[11.5px] text-[#6b7280]">
                            Website
                          </p>
                          <p className="truncate font-mono text-[13px] font-medium text-[#111827]">
                            {urls.productionUrl}
                          </p>
                        </div>
                        <CopyIconButton
                          value={urls.productionUrl}
                          label="website URL"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-3 px-4 py-3">
                        <div className="min-w-0">
                          <p className="text-[11.5px] text-[#6b7280]">
                            Admin panel
                          </p>
                          <p className="truncate font-mono text-[13px] font-medium text-[#111827]">
                            {urls.adminUrl}
                          </p>
                        </div>
                        <CopyIconButton
                          value={urls.adminUrl}
                          label="admin panel URL"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Sub-user credentials group */}
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-[11.5px] font-medium text-[#6b7280]">
                        Admin sign-in credentials
                      </p>
                      <span className="text-[11px] font-medium text-[#92400e]">
                        Shown once only
                      </span>
                    </div>
                    <div className="divide-y divide-[#f1f3f5] rounded-lg border border-[#e5e7eb] bg-white">
                      <div className="flex items-center justify-between gap-3 px-4 py-3">
                        <div className="min-w-0">
                          <p className="text-[11.5px] text-[#6b7280]">
                            Email ID
                          </p>
                          <p className="truncate font-mono text-[13px] font-medium text-[#111827]">
                            {created.tenant.ownerEmail}
                          </p>
                        </div>
                        <CopyIconButton
                          value={created.tenant.ownerEmail}
                          label="login email"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-3 bg-[#fafafa] px-4 py-3">
                        <div className="min-w-0">
                          <p className="text-[11.5px] text-[#6b7280]">
                            Temporary password
                          </p>
                          <p className="select-all truncate font-mono text-[14px] font-semibold tracking-[0.04em] text-[#111827]">
                            {created.oneTimePassword}
                          </p>
                        </div>
                        <CopyIconButton
                          value={created.oneTimePassword}
                          label="temporary password"
                        />
                      </div>
                    </div>
                    <p className="mt-2 text-[12px] text-[#6b7280]">
                      Not stored in plaintext. The client must change this
                      password on first sign-in.
                    </p>
                  </div>

                  {/* Calm confirmation checkbox */}
                  <label className="mt-auto flex cursor-pointer items-center gap-2.5 border-t border-[#eceef2] pt-4 text-[13px] text-[#374151]">
                    <input
                      type="checkbox"
                      checked={savedConfirmed}
                      onChange={(e) => setSavedConfirmed(e.target.checked)}
                      className="rounded border-[#d1d5db] accent-[#111827]"
                    />
                    I&apos;ve saved or shared these credentials.
                  </label>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#eceef2] bg-[#fafbfc] px-6 py-3.5">
                  <button
                    type="button"
                    onClick={() => onViewCreatedTenant(created.tenant)}
                    className="h-9 cursor-pointer rounded-md border border-[#d1d5db] bg-white px-4 text-[13px] font-medium text-[#111827] hover:bg-[#f3f4f6]"
                  >
                    Open tenant
                  </button>
                  <button
                    type="button"
                    disabled={!savedConfirmed}
                    onClick={onClose}
                    className="h-9 cursor-pointer rounded-md bg-[#111827] px-5 text-[13px] font-medium text-white hover:bg-[#1f2937] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Done
                  </button>
                </div>
              </>
            );
          })()
        ) : (
          /* CREATE TENANT FORM */
          <>
            <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#eceef2] px-6 py-4">
              <div>
                <h2
                  id="create-tenant-title"
                  className="text-[16px] font-semibold tracking-[-0.015em] text-[#111827]"
                >
                  Create tenant
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#6b7280]">
                  Provision a subdomain website and sub-user admin login.
                </p>
              </div>
              <button
                type="button"
                onClick={requestClose}
                aria-label="Close create tenant drawer"
                className="cursor-pointer rounded-md p-1.5 text-[#6b7280] hover:bg-[#f3f4f6] hover:text-[#111827]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-6 py-5">
                {/* Section A: Business Name & Domain Name */}
                <fieldset className="flex flex-col gap-3.5">
                  <legend className="mb-1 text-[12px] font-semibold text-[#111827]">
                    Business &amp; web address
                  </legend>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="ct-business-name"
                      className="text-[12px] font-medium text-[#374151]"
                    >
                      Business name <span className="text-[#d92d20]">*</span>
                    </label>
                    <input
                      ref={businessNameRef}
                      id="ct-business-name"
                      type="text"
                      required
                      placeholder="e.g. Sri Lakshmi Bakery"
                      value={businessName}
                      onChange={(e) => handleBusinessNameChange(e.target.value)}
                      className="h-9 rounded-md border border-[#d1d5db] px-3 text-[13px] text-[#111827] placeholder-[#9ca3af] outline-none focus:border-[#111827]"
                    />
                    <p className="text-[11.5px] text-[#6b7280]">
                      Display name shown across the entire customer website.
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="ct-domain-name"
                        className="text-[12px] font-medium text-[#374151]"
                      >
                        Domain name (subdomain slug){" "}
                        <span className="text-[#d92d20]">*</span>
                      </label>
                      {businessName.trim() && (
                        <button
                          type="button"
                          onClick={handleSuggestDomain}
                          className="cursor-pointer text-[11.5px] font-medium text-[#525866] hover:text-[#111827] hover:underline"
                        >
                          Suggest from business name
                        </button>
                      )}
                    </div>

                    <div className="flex h-9 overflow-hidden rounded-md border border-[#d1d5db] bg-white focus-within:border-[#111827]">
                      <input
                        id="ct-domain-name"
                        type="text"
                        required
                        placeholder="srilakshmi"
                        value={domainName}
                        onChange={(e) => handleDomainChange(e.target.value)}
                        className="min-w-0 flex-1 px-3 font-mono text-[13px] text-[#111827] placeholder-[#9ca3af] outline-none"
                      />
                      <span className="inline-flex shrink-0 items-center border-l border-[#e5e7eb] bg-[#f9fafb] px-3 font-mono text-[12px] text-[#6b7280]">
                        .{PRIMARY_DOMAIN}
                      </span>
                    </div>

                    <div
                      className="min-h-[18px] text-[11.5px]"
                      aria-live="polite"
                    >
                      {checkingDomain ? (
                        <span className="text-[#6b7280]">
                          Checking availability…
                        </span>
                      ) : domainValidation.status === "available" ? (
                        <span className="font-medium text-[#067647]">
                          ✓ {domainValidation.message}
                        </span>
                      ) : domainValidation.message ? (
                        <span className="font-medium text-[#b42318]">
                          {domainValidation.message}
                        </span>
                      ) : (
                        <span className="text-[#868c98]">
                          Reserved names (www, admin, super, api, app, demo,
                          demo-*) are blocked.
                        </span>
                      )}
                    </div>

                    {previewUrls && domainValidation.status === "available" && (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md bg-[#f8f9fb] px-3 py-2 font-mono text-[11.5px] text-[#525866]">
                        <span>{previewUrls.productionUrl}</span>
                        <span className="text-[#9ca3af]">·</span>
                        <span>{previewUrls.adminUrl}</span>
                      </div>
                    )}
                  </div>
                </fieldset>

                {/* Section B: Owner Contact */}
                <fieldset className="flex flex-col gap-3.5 border-t border-[#f1f3f5] pt-5">
                  <legend className="mb-1 text-[12px] font-semibold text-[#111827]">
                    Owner contact
                  </legend>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="ct-owner-name"
                        className="text-[12px] font-medium text-[#374151]"
                      >
                        Owner name <span className="text-[#d92d20]">*</span>
                      </label>
                      <input
                        id="ct-owner-name"
                        type="text"
                        required
                        placeholder="e.g. Lakshmi Narayanan"
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        className="h-9 rounded-md border border-[#d1d5db] px-3 text-[13px] outline-none focus:border-[#111827]"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="ct-owner-phone"
                        className="text-[12px] font-medium text-[#374151]"
                      >
                        Phone / WhatsApp{" "}
                        <span className="text-[#d92d20]">*</span>
                      </label>
                      <input
                        id="ct-owner-phone"
                        type="tel"
                        required
                        placeholder="+91 98765 43210"
                        value={ownerPhone}
                        onChange={(e) => setOwnerPhone(e.target.value)}
                        className="h-9 rounded-md border border-[#d1d5db] px-3 text-[13px] outline-none focus:border-[#111827]"
                      />
                    </div>
                  </div>
                </fieldset>

                {/* Section C: Tenant Admin Panel Credentials */}
                <fieldset className="flex flex-col gap-3.5 border-t border-[#f1f3f5] pt-5">
                  <legend className="mb-1 text-[12px] font-semibold text-[#111827]">
                    Tenant admin sign-in credentials
                  </legend>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="ct-owner-email"
                      className="text-[12px] font-medium text-[#374151]"
                    >
                      Admin email ID <span className="text-[#d92d20]">*</span>
                    </label>
                    <input
                      id="ct-owner-email"
                      type="email"
                      required
                      placeholder="owner@business.com"
                      value={ownerEmail}
                      onChange={(e) => setOwnerEmail(e.target.value)}
                      className="h-9 rounded-md border border-[#d1d5db] px-3 text-[13px] outline-none focus:border-[#111827]"
                    />
                    <p className="text-[11.5px] text-[#6b7280]">
                      Used by the client to sign in to{" "}
                      <span className="font-mono">
                        {domainName || "domain"}.{PRIMARY_DOMAIN}/admin
                      </span>
                      .
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <span className="text-[12px] font-medium text-[#374151]">
                      Initial password
                    </span>
                    <div className="grid grid-cols-2 gap-1.5 rounded-md border border-[#e5e7eb] bg-[#f9fafb] p-0.5">
                      {(
                        [
                          { id: "auto", label: "Auto-generate (recommended)" },
                          { id: "manual", label: "Set manually" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setCredentialMode(opt.id)}
                          className={cn(
                            "cursor-pointer rounded px-2.5 py-1.5 text-[12px] font-medium transition-colors",
                            credentialMode === opt.id
                              ? "bg-white text-[#111827] shadow-xs"
                              : "text-[#6b7280] hover:text-[#111827]"
                          )}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {credentialMode === "manual" ? (
                      <div className="flex flex-col gap-1">
                        <div className="relative">
                          <input
                            id="ct-manual-pw"
                            type={showManualPassword ? "text" : "password"}
                            required
                            placeholder="Min 8 chars, upper, lower & number"
                            value={manualPassword}
                            onChange={(e) => setManualPassword(e.target.value)}
                            className="h-9 w-full rounded-md border border-[#d1d5db] pl-3 pr-14 text-[13px] outline-none focus:border-[#111827]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowManualPassword((p) => !p)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[11.5px] font-medium text-[#6b7280] hover:text-[#111827]"
                          >
                            {showManualPassword ? "Hide" : "Show"}
                          </button>
                        </div>
                        <p className="text-[11.5px] text-[#6b7280]">
                          Shown once after creation; tenant must change password
                          on first sign-in.
                        </p>
                      </div>
                    ) : (
                      <p className="text-[11.5px] text-[#6b7280]">
                        A strong temporary password is generated on submit,
                        shown once, and never saved in plaintext.
                      </p>
                    )}
                  </div>
                </fieldset>

                {/* Section D: Business Type, Theme, Plan & Lifecycle */}
                <fieldset className="flex flex-col gap-4 border-t border-[#f1f3f5] pt-5">
                  <legend className="mb-1 text-[12px] font-semibold text-[#111827]">
                    Business type, theme &amp; plan
                  </legend>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-[12px] font-medium text-[#374151]">
                      Business type
                    </span>
                    <div className="grid grid-cols-3 gap-1.5 rounded-md border border-[#e5e7eb] bg-[#f9fafb] p-0.5">
                      {categoryOrder.map((category) => (
                        <button
                          key={category}
                          type="button"
                          onClick={() => handleBusinessTypeChange(category)}
                          className={cn(
                            "cursor-pointer rounded px-2.5 py-1.5 text-[12.5px] font-medium transition-colors",
                            businessType === category
                              ? "bg-white text-[#111827] shadow-xs"
                              : "text-[#6b7280] hover:text-[#111827]"
                          )}
                        >
                          {categoryLabels[category]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-[12px] font-medium text-[#374151]">
                      Theme
                    </span>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {availableThemes.map((tpl) => {
                        const selected = themeSlug === tpl.slug;
                        return (
                          <button
                            key={tpl.slug}
                            type="button"
                            onClick={() => setThemeSlug(tpl.slug)}
                            className={cn(
                              "flex cursor-pointer flex-col gap-2 rounded-lg border p-3 text-left transition-colors",
                              selected
                                ? "border-[#111827] bg-[#f8f9fb] ring-1 ring-[#111827]"
                                : "border-[#e5e7eb] bg-white hover:border-[#cfd4dd]"
                            )}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1">
                                {[
                                  tpl.colors.bg,
                                  tpl.colors.heroBg,
                                  tpl.colors.accent,
                                ].map((color, idx) => (
                                  <span
                                    key={`${tpl.slug}-${idx}`}
                                    className="h-3.5 w-3.5 rounded-sm border border-black/10"
                                    style={{ backgroundColor: color }}
                                  />
                                ))}
                              </span>
                              <a
                                href={getThemePreviewPath(
                                  tpl.category,
                                  tpl.slug
                                )}
                                target="_blank"
                                rel="noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="text-[10.5px] font-medium text-[#6b7280] hover:text-[#111827]"
                              >
                                Preview ↗
                              </a>
                            </div>
                            <span className="text-[12.5px] font-medium text-[#111827]">
                              {tpl.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="ct-plan"
                        className="text-[12px] font-medium text-[#374151]"
                      >
                        Plan tier
                      </label>
                      <select
                        id="ct-plan"
                        value={planTier}
                        onChange={(e) =>
                          setPlanTier(e.target.value as PlanTier)
                        }
                        className="h-9 rounded-md border border-[#d1d5db] bg-white px-2.5 text-[13px]"
                      >
                        <option value="normal">Normal</option>
                        <option value="pro">Pro</option>
                        <option value="super">Super</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="ct-status"
                        className="text-[12px] font-medium text-[#374151]"
                      >
                        Starting status
                      </label>
                      <select
                        id="ct-status"
                        value={status}
                        onChange={(e) =>
                          handleStatusChange(
                            e.target.value as "trial" | "active"
                          )
                        }
                        className="h-9 rounded-md border border-[#d1d5db] bg-white px-2.5 text-[13px]"
                      >
                        <option value="trial">Trial</option>
                        <option value="active">Active</option>
                      </select>
                    </div>
                  </div>

                  <p className="-mt-2 text-[11.5px] text-[#6b7280]">
                    Includes {tierFeaturesEnabled.length} features on{" "}
                    <span className="font-medium capitalize">{planTier}</span>:{" "}
                    {tierFeaturesEnabled.map((f) => f.label).join(", ") ||
                      "None"}
                  </p>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="ct-expiry"
                        className="text-[12px] font-medium text-[#374151]"
                      >
                        {status === "trial"
                          ? "Trial end date"
                          : "Initial expiry date"}
                      </label>
                      <div className="flex items-center gap-1.5 text-[11px]">
                        {(status === "trial"
                          ? [
                              { label: "7d", days: 7 },
                              { label: "14d", days: 14 },
                              { label: "30d", days: 30 },
                            ]
                          : [
                              { label: "1m", days: 30 },
                              { label: "1y", days: 365 },
                            ]
                        ).map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() =>
                              setExpiryDate(futureDateStr(preset.days))
                            }
                            className="cursor-pointer rounded border border-[#e5e7eb] bg-white px-1.5 py-0.5 font-medium text-[#525866] hover:bg-[#f3f4f6]"
                          >
                            +{preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <input
                      id="ct-expiry"
                      type="date"
                      required
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(e.target.value)}
                      className="h-9 rounded-md border border-[#d1d5db] px-3 text-[13px] outline-none focus:border-[#111827]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="ct-notes"
                      className="text-[12px] font-medium text-[#374151]"
                    >
                      Internal notes{" "}
                      <span className="font-normal text-[#868c98]">
                        (optional)
                      </span>
                    </label>
                    <textarea
                      id="ct-notes"
                      rows={2}
                      placeholder="Onboarding context, follow-up timing, etc."
                      value={internalNotes}
                      onChange={(e) => setInternalNotes(e.target.value)}
                      className="rounded-md border border-[#d1d5db] p-2.5 text-[13px] outline-none focus:border-[#111827]"
                    />
                  </div>
                </fieldset>

                {formError && (
                  <p
                    role="alert"
                    className="rounded-md border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-[12.5px] text-[#b91c1c]"
                  >
                    {formError}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[#eceef2] bg-[#fafbfc] px-6 py-3.5">
                <button
                  type="button"
                  onClick={requestClose}
                  className="h-9 cursor-pointer rounded-md border border-[#d1d5db] bg-white px-4 text-[13px] font-medium text-[#374151] hover:bg-[#f3f4f6]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || checkingDomain}
                  className="inline-flex h-9 cursor-pointer items-center justify-center rounded-md bg-[#111827] px-5 text-[13px] font-medium text-white hover:bg-[#1f2937] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? "Creating…" : "Create tenant"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

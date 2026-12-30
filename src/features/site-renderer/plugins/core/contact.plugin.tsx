"use client";

import { FormEvent, useState } from "react";
import { ApiClientError, apiRequest } from "@/lib/api/client";
import {
  buildTelHref,
  buildWhatsAppHref,
  getSafeHttpUrl,
} from "../../engine/sanitize";
import type { SectionComponentProps, SectionPlugin } from "../../engine/types";
import { SocialLinksRow } from "./SocialIcons";

function ContactSection({ ctx, config }: SectionComponentProps) {
  const { storefront, brand, copy, isPreview } = ctx;
  const enquiryEnabled = storefront.effectiveFeatures.enquiry_inbox !== false;
  const branches = storefront.branches;

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [summary, setSummary] = useState("");
  const [extra, setExtra] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const waHref = buildWhatsAppHref(
    brand.whatsappNumber,
    `Hi ${brand.businessName}, I'd like to enquire about ${copy.requestTitle.toLowerCase()}.`
  );

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || submitting) return;
    setError(null);

    if (isPreview) {
      setSubmitted(true);
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest(
        `/api/public/sites/${encodeURIComponent(storefront.tenant.subdomain)}/requests`,
        {
          method: "POST",
          body: JSON.stringify({
            requestType: copy.requestTitle,
            customerName: customerName.trim(),
            phone: phone.trim(),
            email: email.trim(),
            summary: summary.trim(),
            payload: extra,
          }),
        }
      );
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Could not send your request. Please try again or reach us on WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      className="scroll-mt-20 border-b border-[var(--tpl-border)] bg-[var(--tpl-surface)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          {/* Contact & Branches info */}
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="text-[clamp(1.6rem,2.8vw,2.2rem)] leading-tight [font-family:var(--tpl-heading-font)] [font-weight:var(--tpl-heading-weight)] [letter-spacing:var(--tpl-letter-spacing)] [text-transform:var(--tpl-heading-transform)]">
                {config.label || "Contact & Visit"}
              </h2>
              <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--tpl-muted)]">
                {copy.requestSubtitle}
              </p>
            </div>

            <div className="flex flex-col gap-4">
              {branches.map((branch) => {
                const branchTel = buildTelHref(branch.phone);
                const branchTel2 = buildTelHref(branch.secondaryPhone);
                const mapHref = getSafeHttpUrl(branch.mapUrl);
                return (
                  <div
                    key={branch.id}
                    className="rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-bg)] p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[15.5px] font-semibold text-[var(--tpl-text)]">
                        {branch.name}
                      </h3>
                      {mapHref && (
                        <a
                          href={mapHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 text-[12.5px] font-semibold text-[var(--tpl-accent)] hover:underline"
                        >
                          Directions ↗
                        </a>
                      )}
                    </div>
                    {branch.address && (
                      <p className="mt-1.5 text-[14px] leading-[1.55] text-[var(--tpl-muted)]">
                        {branch.address}
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13.5px]">
                      {branchTel && (
                        <a
                          href={branchTel}
                          className="font-medium text-[var(--tpl-text)] hover:text-[var(--tpl-accent)]"
                        >
                          {branch.phone}
                        </a>
                      )}
                      {branchTel2 && (
                        <a
                          href={branchTel2}
                          className="text-[var(--tpl-muted)] hover:text-[var(--tpl-text)]"
                        >
                          {branch.secondaryPhone}
                        </a>
                      )}
                      {branch.email && (
                        <a
                          href={`mailto:${branch.email}`}
                          className="text-[var(--tpl-muted)] hover:text-[var(--tpl-text)]"
                        >
                          {branch.email}
                        </a>
                      )}
                    </div>
                    {branch.hours && (
                      <p className="mt-2 text-[12.5px] text-[var(--tpl-muted)]">
                        {branch.hours}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center rounded-[var(--tpl-radius)] bg-[#067647] px-5 text-[13.5px] font-semibold text-white transition-opacity hover:opacity-90"
                >
                  Chat on WhatsApp ↗
                </a>
              )}
              <SocialLinksRow links={brand.socialLinks} />
            </div>
          </div>

          {/* Niche-specific live request form */}
          {enquiryEnabled && (
            <div className="rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-bg)] p-6">
              {submitted ? (
                <div className="py-10 text-center" role="status">
                  <div className="mx-auto mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#ecfdf3] text-[20px] text-[#067647]">
                    ✓
                  </div>
                  <h3 className="text-[18px] font-semibold text-[var(--tpl-text)]">
                    {isPreview ? "Preview enquiry submitted" : "Request received"}
                  </h3>
                  <p className="mx-auto mt-2 max-w-[360px] text-[14px] text-[var(--tpl-muted)]">
                    {isPreview
                      ? "In a live website, this request lands straight inside the business owner's admin inbox."
                      : `Thank you, ${customerName.trim()}. ${brand.businessName} will reach out to ${phone.trim()} shortly.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setCustomerName("");
                      setPhone("");
                      setEmail("");
                      setSummary("");
                      setExtra({});
                    }}
                    className="mt-5 h-9 cursor-pointer rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] px-4 text-[13px] font-medium text-[var(--tpl-text)]"
                  >
                    Send another request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <div>
                    <h3 className="text-[18px] font-semibold text-[var(--tpl-text)]">
                      {copy.requestTitle}
                    </h3>
                    {isPreview && (
                      <p className="mt-1 text-[12px] text-[var(--tpl-muted)]">
                        Sample preview mode — form submissions are simulated safely.
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <label className="flex flex-col gap-1.5 text-[12.5px] font-medium text-[var(--tpl-text)]">
                      <span>Your name *</span>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Full name"
                        className="h-10 rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] px-3 text-[13.5px] text-[var(--tpl-text)] outline-none focus:border-[var(--tpl-accent)]"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5 text-[12.5px] font-medium text-[var(--tpl-text)]">
                      <span>Phone / WhatsApp *</span>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="h-10 rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] px-3 text-[13.5px] text-[var(--tpl-text)] outline-none focus:border-[var(--tpl-accent)]"
                      />
                    </label>
                  </div>

                  {copy.extraRequestFields.length > 0 && (
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      {copy.extraRequestFields.map((field) => (
                        <label
                          key={field.key}
                          className="flex flex-col gap-1.5 text-[12.5px] font-medium text-[var(--tpl-text)]"
                        >
                          <span>{field.label}</span>
                          {field.type === "select" ? (
                            <select
                              value={extra[field.key] ?? ""}
                              onChange={(e) =>
                                setExtra((prev) => ({
                                  ...prev,
                                  [field.key]: e.target.value,
                                }))
                              }
                              className="h-10 rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] px-3 text-[13.5px] text-[var(--tpl-text)] outline-none focus:border-[var(--tpl-accent)]"
                            >
                              <option value="">Select…</option>
                              {(field.options ?? []).map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type={field.type}
                              value={extra[field.key] ?? ""}
                              onChange={(e) =>
                                setExtra((prev) => ({
                                  ...prev,
                                  [field.key]: e.target.value,
                                }))
                              }
                              placeholder={field.placeholder}
                              className="h-10 rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] px-3 text-[13.5px] text-[var(--tpl-text)] outline-none focus:border-[var(--tpl-accent)]"
                            />
                          )}
                        </label>
                      ))}
                    </div>
                  )}

                  <label className="flex flex-col gap-1.5 text-[12.5px] font-medium text-[var(--tpl-text)]">
                    <span>Message / notes</span>
                    <textarea
                      rows={3}
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      placeholder="Share any extra details…"
                      className="rounded-[var(--tpl-radius)] border border-[var(--tpl-border)] bg-[var(--tpl-surface)] p-3 text-[13.5px] text-[var(--tpl-text)] outline-none focus:border-[var(--tpl-accent)]"
                    />
                  </label>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-[var(--tpl-radius)] border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-[12.5px] text-[#b91c1c]"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-11 cursor-pointer rounded-[var(--tpl-radius)] bg-[var(--tpl-accent)] px-5 text-[14px] font-semibold text-[var(--tpl-accent-text)] transition-opacity hover:opacity-90 disabled:opacity-60"
                  >
                    {submitting ? "Sending…" : copy.primaryCta}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export const contactPlugin: SectionPlugin = {
  key: "contact",
  scope: "core",
  anchorId: "contact",
  navLabel: "Contact",
  showInNav: true,
  showWhenEmpty: true,
  hasContent: () => true,
  Component: ContactSection,
};

"use client";

import { FormEvent, useEffect, useState } from "react";
import { useTenantAdmin } from "../context/TenantAdminContext";
import { extractYouTubeId } from "../lib/youtube";
import type { TenantAboutBlock, TenantFaqRow } from "../types";
import {
  AdminButton,
  AdminCard,
  ConfirmDialog,
  EmptyState,
  SectionHeader,
  inputCls,
  labelCls,
  textareaCls,
} from "./ui";

export function AboutFaqTab() {
  const {
    workspace,
    tenantApi,
    uploadMedia,
    deleteMediaByUrl,
    patchWorkspace,
    canManageSection,
    showToast,
  } = useTenantAdmin();

  const [blockDrafts, setBlockDrafts] = useState<Record<string, string>>({});
  const [busyBlockId, setBusyBlockId] = useState<string | null>(null);
  const [confirmBlock, setConfirmBlock] = useState<TenantAboutBlock | null>(null);

  const [faqEditingId, setFaqEditingId] = useState<string | null>(null);
  const [confirmFaq, setConfirmFaq] = useState<TenantFaqRow | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [savingFaq, setSavingFaq] = useState(false);
  const [busyFaqId, setBusyFaqId] = useState<string | null>(null);

  useEffect(() => {
    if (!workspace) return;
    const next: Record<string, string> = {};
    for (const b of workspace.aboutBlocks) next[b.id] = b.content;
    setBlockDrafts(next);
  }, [workspace?.aboutBlocks]);

  if (!workspace) return null;

  const canAbout = canManageSection("about");
  const canFaq = canManageSection("faq");

  async function handleSaveBlock(block: TenantAboutBlock) {
    const content = (blockDrafts[block.id] ?? block.content).trim();
    if (block.type === "video" && content && !extractYouTubeId(content)) {
      showToast("Please enter a valid YouTube link.");
      return;
    }
    const normalized =
      block.type === "video" && content
        ? `https://www.youtube.com/watch?v=${extractYouTubeId(content)}`
        : content;

    setBusyBlockId(block.id);
    try {
      const updated = await tenantApi<TenantAboutBlock>(
        `/api/tenant/about-blocks/${block.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ content: normalized }),
        }
      );
      patchWorkspace((prev) => ({
        ...prev,
        aboutBlocks: prev.aboutBlocks.map((b) => (b.id === block.id ? updated : b)),
      }));
      showToast("Story block saved");
    } catch {
      // Handled
    } finally {
      setBusyBlockId(null);
    }
  }

  async function handleAddBlock(type: TenantAboutBlock["type"]) {
    setBusyBlockId(`new-${type}`);
    try {
      const created = await tenantApi<TenantAboutBlock>(
        "/api/tenant/about-blocks",
        {
          method: "POST",
          body: JSON.stringify({
            blockType: type,
            content: "",
            mediaUrl: null,
            position: workspace!.aboutBlocks.length,
          }),
        }
      );
      patchWorkspace((prev) => ({
        ...prev,
        aboutBlocks: [...prev.aboutBlocks, created],
      }));
      showToast("Block added");
    } catch {
      // Handled
    } finally {
      setBusyBlockId(null);
    }
  }

  async function handleUploadBlockImage(block: TenantAboutBlock, file: File | null) {
    if (!file) return;
    setBusyBlockId(block.id);
    const uploaded = await uploadMedia("about", file);
    if (!uploaded) {
      setBusyBlockId(null);
      return;
    }
    try {
      const updated = await tenantApi<TenantAboutBlock>(
        `/api/tenant/about-blocks/${block.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            mediaUrl: uploaded.publicUrl,
            content: (blockDrafts[block.id] ?? block.content).trim(),
          }),
        }
      );
      patchWorkspace((prev) => ({
        ...prev,
        aboutBlocks: prev.aboutBlocks.map((b) => (b.id === block.id ? updated : b)),
      }));
      if (block.mediaUrl) await deleteMediaByUrl(block.mediaUrl);
      showToast("Story photo updated");
    } catch {
      await deleteMediaByUrl(uploaded.publicUrl);
    } finally {
      setBusyBlockId(null);
    }
  }

  async function executeDeleteBlock() {
    if (!confirmBlock) return;
    const block = confirmBlock;
    setBusyBlockId(block.id);
    try {
      await tenantApi(`/api/tenant/about-blocks/${block.id}`, {
        method: "DELETE",
      });
      patchWorkspace((prev) => ({
        ...prev,
        aboutBlocks: prev.aboutBlocks.filter((b) => b.id !== block.id),
      }));
      if (block.mediaUrl) await deleteMediaByUrl(block.mediaUrl);
      setConfirmBlock(null);
      showToast("Block removed");
    } catch {
      // Handled
    } finally {
      setBusyBlockId(null);
    }
  }

  function startEditFaq(faq: TenantFaqRow) {
    setFaqEditingId(faq.id);
    setQuestion(faq.question);
    setAnswer(faq.answer);
  }

  function resetFaqForm() {
    setFaqEditingId(null);
    setQuestion("");
    setAnswer("");
  }

  async function handleSubmitFaq(e: FormEvent) {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    setSavingFaq(true);
    try {
      const payload = {
        question: question.trim(),
        answer: answer.trim(),
      };
      if (faqEditingId) {
        const updated = await tenantApi<TenantFaqRow>(
          `/api/tenant/faqs/${faqEditingId}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
        patchWorkspace((prev) => ({
          ...prev,
          faqs: prev.faqs.map((f) => (f.id === faqEditingId ? updated : f)),
        }));
        showToast("Question updated");
      } else {
        const created = await tenantApi<TenantFaqRow>("/api/tenant/faqs", {
          method: "POST",
          body: JSON.stringify({
            ...payload,
            position: workspace!.faqs.length,
            enabled: true,
          }),
        });
        patchWorkspace((prev) => ({
          ...prev,
          faqs: [...prev.faqs, created],
        }));
        showToast("Question added");
      }
      resetFaqForm();
    } catch {
      // Handled
    } finally {
      setSavingFaq(false);
    }
  }

  async function executeDeleteFaq() {
    if (!confirmFaq) return;
    const faq = confirmFaq;
    setBusyFaqId(faq.id);
    try {
      await tenantApi(`/api/tenant/faqs/${faq.id}`, { method: "DELETE" });
      patchWorkspace((prev) => ({
        ...prev,
        faqs: prev.faqs.filter((f) => f.id !== faq.id),
      }));
      if (faqEditingId === faq.id) resetFaqForm();
      setConfirmFaq(null);
      showToast("FAQ removed");
    } catch {
      // Handled
    } finally {
      setBusyFaqId(null);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      {canAbout && (
        <div>
          <SectionHeader
            title="About Your Story"
            subtitle="Build your story with headings, paragraphs, photos and optional YouTube clips."
          />

          <div className="flex flex-col gap-3">
            {workspace.aboutBlocks.length === 0 ? (
              <EmptyState
                title="No story blocks yet"
                description="Add a heading or paragraph below to introduce your business."
              />
            ) : (
              workspace.aboutBlocks.map((block) => {
                const draft = blockDrafts[block.id] ?? block.content;
                const isDirty = draft.trim() !== block.content.trim();
                const isBusy = busyBlockId === block.id;

                return (
                  <AdminCard key={block.id} className="p-4 sm:p-5">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className={labelCls}>
                        {block.type === "heading"
                          ? "Heading"
                          : block.type === "video"
                            ? "YouTube link"
                            : block.type === "image"
                              ? "Photo & caption"
                              : "Paragraph"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <AdminButton
                          variant={isDirty ? "primary" : "secondary"}
                          size="sm"
                          disabled={isBusy || !isDirty}
                          onClick={() => void handleSaveBlock(block)}
                        >
                          {isBusy ? "Saving…" : "Save"}
                        </AdminButton>
                        <AdminButton
                          variant="ghost"
                          size="sm"
                          disabled={isBusy}
                          className="text-[var(--adm-danger-text)]"
                          onClick={() => setConfirmBlock(block)}
                        >
                          Delete
                        </AdminButton>
                      </div>
                    </div>

                    {block.type === "image" && (
                      <div className="mb-3 flex flex-col gap-2">
                        {block.mediaUrl ? (
                          <img
                            src={block.mediaUrl}
                            alt={block.content || "Story photo"}
                            className="h-44 w-full rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] object-cover"
                          />
                        ) : (
                          <div className="flex h-20 items-center justify-center rounded-[var(--adm-radius-sm)] border border-dashed border-[var(--adm-border)] bg-[var(--adm-bg)] text-[12px] text-[var(--adm-muted)]">
                            No photo uploaded yet
                          </div>
                        )}
                        <label className="inline-flex h-8 w-fit cursor-pointer items-center rounded-[var(--adm-radius-sm)] border border-[var(--adm-border)] bg-[var(--adm-surface)] px-3 text-[12px] font-medium text-[var(--adm-text)] hover:bg-[var(--adm-surface-hover)]">
                          {isBusy
                            ? "Uploading…"
                            : block.mediaUrl
                              ? "Replace photo"
                              : "Upload photo"}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            disabled={isBusy}
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0] ?? null;
                              e.target.value = "";
                              void handleUploadBlockImage(block, file);
                            }}
                          />
                        </label>
                      </div>
                    )}

                    {block.type === "text" ? (
                      <textarea
                        rows={3}
                        maxLength={5000}
                        value={draft}
                        onChange={(e) =>
                          setBlockDrafts((prev) => ({
                            ...prev,
                            [block.id]: e.target.value,
                          }))
                        }
                        className={textareaCls}
                      />
                    ) : (
                      <input
                        maxLength={block.type === "video" ? 500 : 300}
                        placeholder={
                          block.type === "video"
                            ? "https://youtube.com/watch?v=..."
                            : block.type === "image"
                              ? "Short caption for this photo"
                              : "Section heading"
                        }
                        value={draft}
                        onChange={(e) =>
                          setBlockDrafts((prev) => ({
                            ...prev,
                            [block.id]: e.target.value,
                          }))
                        }
                        className={inputCls}
                      />
                    )}
                  </AdminCard>
                );
              })
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              <AdminButton
                variant="secondary"
                size="sm"
                disabled={busyBlockId !== null}
                onClick={() => void handleAddBlock("heading")}
              >
                + Heading
              </AdminButton>
              <AdminButton
                variant="secondary"
                size="sm"
                disabled={busyBlockId !== null}
                onClick={() => void handleAddBlock("text")}
              >
                + Paragraph
              </AdminButton>
              <AdminButton
                variant="secondary"
                size="sm"
                disabled={busyBlockId !== null}
                onClick={() => void handleAddBlock("image")}
              >
                + Photo block
              </AdminButton>
              <AdminButton
                variant="secondary"
                size="sm"
                disabled={busyBlockId !== null}
                onClick={() => void handleAddBlock("video")}
              >
                + YouTube link
              </AdminButton>
            </div>
          </div>
        </div>
      )}

      {canFaq && (
        <div>
          <h2 className="mb-3 text-[17px] font-semibold tracking-[-0.015em] text-[var(--adm-text)]">
            Common questions (FAQ)
          </h2>

          {workspace.faqs.length === 0 ? (
            <EmptyState
              title="No FAQs added yet"
              description="Answer questions customers ask repeatedly so they convert faster."
            />
          ) : (
            <AdminCard className="mb-4 overflow-hidden">
              <ul className="divide-y divide-[var(--adm-border-subtle)]">
                {workspace.faqs.map((faq) => (
                  <li
                    key={faq.id}
                    className="flex flex-col gap-2 px-4 py-3.5 transition-colors hover:bg-[var(--adm-surface-hover)] sm:flex-row sm:items-start sm:justify-between sm:px-5"
                  >
                    <div className="min-w-0">
                      <p className="text-[13.5px] font-semibold text-[var(--adm-text)]">
                        {faq.question}
                      </p>
                      <p className="mt-0.5 text-[12.5px] leading-[1.5] text-[var(--adm-muted)]">
                        {faq.answer}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <AdminButton
                        variant="ghost"
                        size="sm"
                        onClick={() => startEditFaq(faq)}
                      >
                        Edit
                      </AdminButton>
                      <AdminButton
                        variant="ghost"
                        size="sm"
                        disabled={busyFaqId === faq.id}
                        className="text-[var(--adm-danger-text)]"
                        onClick={() => setConfirmFaq(faq)}
                      >
                        Delete
                      </AdminButton>
                    </div>
                  </li>
                ))}
              </ul>
            </AdminCard>
          )}

          <AdminCard className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[13.5px] font-semibold text-[var(--adm-text)]">
                {faqEditingId ? "Edit question" : "Add new question"}
              </p>
              {faqEditingId && (
                <AdminButton variant="ghost" size="sm" onClick={resetFaqForm}>
                  Cancel edit
                </AdminButton>
              )}
            </div>
            <form
              onSubmit={(e) => void handleSubmitFaq(e)}
              className="flex flex-col gap-3"
            >
              <div>
                <label htmlFor="faq-q" className={labelCls}>
                  Question
                </label>
                <input
                  id="faq-q"
                  required
                  maxLength={300}
                  placeholder="e.g. Do you offer free trial sessions?"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className={`${inputCls} mt-1`}
                />
              </div>
              <div>
                <label htmlFor="faq-a" className={labelCls}>
                  Answer
                </label>
                <textarea
                  id="faq-a"
                  required
                  maxLength={2000}
                  rows={2}
                  placeholder="Write a clear, concise answer"
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  className={`${textareaCls} mt-1`}
                />
              </div>
              <div className="flex justify-end">
                <AdminButton type="submit" disabled={savingFaq}>
                  {savingFaq
                    ? "Saving…"
                    : faqEditingId
                      ? "Save changes"
                      : "+ Add question"}
                </AdminButton>
              </div>
            </form>
          </AdminCard>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmBlock)}
        title="Delete story block?"
        description="This block will be removed from your About section."
        confirmLabel="Delete block"
        busy={busyBlockId === confirmBlock?.id}
        onCancel={() => setConfirmBlock(null)}
        onConfirm={() => void executeDeleteBlock()}
      />

      <ConfirmDialog
        open={Boolean(confirmFaq)}
        title="Delete FAQ question?"
        description={`"${confirmFaq?.question ?? ""}" will be removed from your website.`}
        confirmLabel="Delete FAQ"
        busy={busyFaqId === confirmFaq?.id}
        onCancel={() => setConfirmFaq(null)}
        onConfirm={() => void executeDeleteFaq()}
      />
    </div>
  );
}

"use client";

import { FormEvent, useState } from "react";
import { useTenantAdmin } from "../context/TenantAdminContext";
import {
  AdminButton,
  AdminCard,
  SectionHeader,
  inputCls,
  labelCls,
  textareaCls,
} from "./ui";

export function AboutFaqTab() {
  const { workspace, updateWorkspace } = useTenantAdmin();
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  if (!workspace) return null;

  function updateBlock(id: string, content: string) {
    updateWorkspace((prev) => ({
      ...prev,
      aboutBlocks: prev.aboutBlocks.map((b) =>
        b.id === id ? { ...b, content } : b
      ),
    }));
  }

  function handleAddFaq(e: FormEvent) {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    updateWorkspace(
      (prev) => ({
        ...prev,
        faqs: [
          ...prev.faqs,
          {
            id: `fq-${Date.now()}`,
            question: question.trim(),
            answer: answer.trim(),
          },
        ],
      }),
      "Question added"
    );
    setQuestion("");
    setAnswer("");
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <SectionHeader
          title="About & FAQ"
          subtitle="Tell your story in your own words and answer the questions customers ask most."
        />

        <div className="flex flex-col gap-4">
          {workspace.aboutBlocks.map((block) => (
            <AdminCard key={block.id} className="p-5">
              <label className={labelCls}>
                {block.type === "heading"
                  ? "Story heading"
                  : block.type === "video"
                    ? "YouTube link"
                    : "Story paragraph"}
              </label>
              {block.type === "text" ? (
                <textarea
                  rows={4}
                  value={block.content}
                  onChange={(e) => updateBlock(block.id, e.target.value)}
                  className={`${textareaCls} mt-2`}
                />
              ) : (
                <input
                  value={block.content}
                  onChange={(e) => updateBlock(block.id, e.target.value)}
                  className={`${inputCls} mt-2`}
                />
              )}
            </AdminCard>
          ))}

          <div className="flex flex-wrap gap-2">
            <AdminButton
              variant="secondary"
              size="sm"
              onClick={() =>
                updateWorkspace(
                  (prev) => ({
                    ...prev,
                    aboutBlocks: [
                      ...prev.aboutBlocks,
                      { id: `ab-${Date.now()}`, type: "text", content: "" },
                    ],
                  }),
                  "Paragraph block added"
                )
              }
            >
              + Add paragraph
            </AdminButton>
            <AdminButton
              variant="secondary"
              size="sm"
              onClick={() =>
                updateWorkspace(
                  (prev) => ({
                    ...prev,
                    aboutBlocks: [
                      ...prev.aboutBlocks,
                      { id: `ab-${Date.now()}`, type: "video", content: "" },
                    ],
                  }),
                  "YouTube block added"
                )
              }
            >
              + Add video link
            </AdminButton>
          </div>
        </div>
      </div>

      {/* FAQ editor */}
      <div>
        <h2 className="mb-4 text-[20px] font-bold text-[var(--adm-text)] [font-family:var(--adm-heading-font)]">
          Common questions (FAQ)
        </h2>

        <div className="mb-4 flex flex-col gap-3">
          {workspace.faqs.map((faq) => (
            <AdminCard key={faq.id} className="p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[14.5px] font-semibold text-[var(--adm-text)]">
                    {faq.question}
                  </p>
                  <p className="mt-1 text-[13px] leading-relaxed text-[var(--adm-muted)]">
                    {faq.answer}
                  </p>
                </div>
                <AdminButton
                  variant="ghost"
                  size="sm"
                  className="text-[var(--adm-danger-text)]"
                  onClick={() =>
                    updateWorkspace(
                      (prev) => ({
                        ...prev,
                        faqs: prev.faqs.filter((f) => f.id !== faq.id),
                      }),
                      "FAQ removed"
                    )
                  }
                >
                  Delete
                </AdminButton>
              </div>
            </AdminCard>
          ))}
        </div>

        <AdminCard className="p-5">
          <form onSubmit={handleAddFaq} className="flex flex-col gap-3">
            <div>
              <label htmlFor="faq-q" className={labelCls}>
                New question
              </label>
              <input
                id="faq-q"
                required
                placeholder="e.g. Do you deliver nearby?"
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
                rows={2}
                placeholder="Write a short, friendly reply"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                className={`${textareaCls} mt-1`}
              />
            </div>
            <div className="flex justify-end">
              <AdminButton type="submit">+ Add question</AdminButton>
            </div>
          </form>
        </AdminCard>
      </div>
    </div>
  );
}

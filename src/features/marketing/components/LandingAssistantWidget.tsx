"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { BUSINESS_TYPES } from "@/config/business-types";
import { ApiClientError, apiRequest } from "@/lib/api/client";
import { cn } from "@/lib/cn";
import { readStorageJson, writeStorageJson } from "@/lib/storage";
import {
  findThemeShowcaseItem,
  themeShowcaseItems,
} from "../data/theme-showcase";
import { useDemoSelection } from "./DemoSelectionContext";

const VISITOR_STORAGE_KEY = "elite_assistant_visitor_v1";

type BusinessTypeOption = string;

interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  themeKeys?: string[];
  suggestions?: string[];
  openLeadForm?: boolean;
  leadBusinessType?: BusinessTypeOption;
  showWhatsApp?: boolean;
}

const INITIAL_SUGGESTIONS = [
  ...BUSINESS_TYPES.slice(0, 4).map((bt) => `Show ${bt.shortLabel.toLowerCase()} themes`),
  "How does pricing work?",
  "Book a demo",
];

function createWelcomeMessage(): ChatMessage {
  return {
    id: "welcome",
    sender: "assistant",
    text: `Hi! Ask anything about our ${BUSINESS_TYPES.map((b) => b.shortLabel).join(", ")} websites — or tap a quick topic below to preview live themes and pricing details.`,
    suggestions: INITIAL_SUGGESTIONS,
  };
}

function getOrCreateVisitorKey(): string {
  const existing = readStorageJson<string | null>(VISITOR_STORAGE_KEY, null);
  if (existing && existing.length >= 8) return existing;

  const generated =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? `v-${crypto.randomUUID()}`
      : `v-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  writeStorageJson(VISITOR_STORAGE_KEY, generated);
  return generated;
}

function getSupportWhatsAppUrl(lastQuestion: string): string | null {
  const raw = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP?.replace(/\D/g, "") ?? "";
  if (raw.length < 10) return null;
  const text = encodeURIComponent(
    lastQuestion
      ? `Hi Elite team, I had a question from your website: "${lastQuestion}"`
      : "Hi Elite team, I'd like to know more about a website for my business."
  );
  return `https://wa.me/${raw}?text=${text}`;
}

export function LandingAssistantWidget() {
  const demoCtx = useDemoSelection();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createWelcomeMessage(),
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorKey, setVisitorKey] = useState<string>("");

  // Inline lead capture state
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(false);
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadError, setLeadError] = useState<string | null>(null);
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadBusinessName, setLeadBusinessName] = useState("");
  const [leadBusinessType, setLeadBusinessType] =
    useState<BusinessTypeOption>("bakery");
  const [selectedThemeKey, setSelectedThemeKey] = useState<string | null>(null);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setVisitorKey(getOrCreateVisitorKey());
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (expanded) {
          setExpanded(false);
        } else {
          setOpen(false);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    window.setTimeout(() => inputRef.current?.focus(), 120);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, expanded]);

  useEffect(() => {
    if (!open) return;
    listEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, leadOpen, leadSubmitted, sending, open]);

  const lastUserQuestion =
    [...messages].reverse().find((m) => m.sender === "user")?.text ?? "";
  const waUrl = getSupportWhatsAppUrl(lastUserQuestion);

  async function sendMessage(rawText: string) {
    const text = rawText.trim();
    if (!text || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const key = visitorKey || getOrCreateVisitorKey();
      const res = await apiRequest<{
        sessionId: string;
        reply: string;
        intentKey: string;
        wasFallback: boolean;
        themeKeys?: string[];
        suggestions: string[];
        openLeadForm?: boolean;
        leadBusinessType?: BusinessTypeOption;
        showWhatsApp?: boolean;
      }>("/api/public/assistant/message", {
        method: "POST",
        body: JSON.stringify({
          sessionId,
          visitorKey: key,
          message: text,
          sourcePath:
            typeof window !== "undefined" ? window.location.pathname : "/",
        }),
      });

      setSessionId(res.data.sessionId);

      if (res.data.leadBusinessType) {
        setLeadBusinessType(res.data.leadBusinessType);
      }
      if (res.data.openLeadForm && !leadSubmitted) {
        setLeadOpen(true);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: "assistant",
          text: res.data.reply,
          themeKeys: res.data.themeKeys,
          suggestions: res.data.suggestions,
          openLeadForm: res.data.openLeadForm,
          leadBusinessType: res.data.leadBusinessType,
          showWhatsApp: res.data.showWhatsApp,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          sender: "assistant",
          text:
            err instanceof ApiClientError
              ? err.message
              : "Sorry, something went wrong. You can also request a callback below.",
          openLeadForm: true,
          suggestions: ["Show bakery themes", "Book a demo"],
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  function handleFormSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void sendMessage(input);
  }

  function handleOpenTheme(themeKey: string) {
    const item = findThemeShowcaseItem(themeKey);
    if (!item || !demoCtx) return;
    setSelectedThemeKey(item.key);
    setLeadBusinessType(item.template.category);
    // Close chat panel briefly so the Canva-style modal has full space
    setOpen(false);
    demoCtx.openPreviewModal(item, themeShowcaseItems);
  }

  async function handleLeadSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!leadName.trim() || !leadPhone.trim() || leadSubmitting) return;
    setLeadError(null);
    setLeadSubmitting(true);

    const userQuestions = messages
      .filter((m) => m.sender === "user")
      .map((m) => m.text)
      .slice(-5)
      .join(" | ");

    try {
      await apiRequest("/api/public/leads", {
        method: "POST",
        body: JSON.stringify({
          name: leadName.trim(),
          phone: leadPhone.trim(),
          businessName: leadBusinessName.trim(),
          businessTypeKey: leadBusinessType,
          selectedThemeKey: selectedThemeKey ?? demoCtx?.bookedTheme?.key ?? null,
          selectedPlanTier:
            demoCtx?.bookedPlan?.id === "normal" ||
            demoCtx?.bookedPlan?.id === "pro" ||
            demoCtx?.bookedPlan?.id === "super"
              ? demoCtx.bookedPlan.id
              : null,
          source: "chatbot",
          chatSessionId: sessionId,
          chatSummary: userQuestions.slice(0, 950),
        }),
      });
      setLeadSubmitted(true);
      setLeadOpen(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `lead-ok-${Date.now()}`,
          sender: "assistant",
          text: `Thanks, ${leadName.trim()}! We've saved your callback request for ${leadPhone.trim()}. Our team will reach out shortly.`,
          suggestions: ["Show bakery themes", "Show gym themes", "Show salon themes"],
        },
      ]);
    } catch (err) {
      setLeadError(
        err instanceof ApiClientError
          ? err.message
          : "Could not save your request. Please try again."
      );
    } finally {
      setLeadSubmitting(false);
    }
  }

  function handleResetConversation() {
    setMessages([createWelcomeMessage()]);
    setSessionId(null);
    setLeadOpen(false);
    setLeadSubmitted(false);
    setLeadError(null);
    setSelectedThemeKey(null);
  }

  return (
    <>
      {/* Subtle floating trigger */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Elite assistant"
          className="fixed bottom-5 right-5 z-40 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-[#27272a] bg-[#111827] px-4 text-[13.5px] font-medium text-white shadow-[0_10px_28px_rgba(17,24,39,0.22)] transition-transform duration-150 hover:bg-[#1f2937] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111827]"
        >
          <svg
            className="h-4 w-4 text-[#e5b84b]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <span>Questions?</span>
        </button>
      )}

      {/* Assistant Panel */}
      {open && (
        <>
          {/* Backdrop: always on mobile, subtle when expanded into right-side panel */}
          <div
            className={cn(
              "fixed inset-0 z-40 bg-black/25 backdrop-blur-[1px] transition-opacity",
              expanded ? "block" : "sm:hidden"
            )}
            onClick={() => (expanded ? setExpanded(false) : setOpen(false))}
            aria-hidden="true"
          />

          <section
            role="dialog"
            aria-label="Elite Assistant"
            className={cn(
              "fixed z-50 flex flex-col overflow-hidden bg-white transition-all duration-200 ease-out",
              expanded
                ? "inset-y-0 right-0 h-dvh w-full border-l border-[#e5e7eb] shadow-[-24px_0_64px_rgba(15,23,42,0.18)] sm:w-[560px] lg:w-[600px]"
                : "inset-x-3 bottom-3 h-[min(86dvh,660px)] rounded-2xl border border-[#e5e7eb] shadow-[0_24px_64px_rgba(15,23,42,0.22)] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:h-[min(660px,calc(100dvh-76px))] sm:w-[448px]"
            )}
          >
            {/* Header */}
            <header
              className={cn(
                "flex shrink-0 items-center justify-between gap-3 border-b border-[#eceef2] bg-[#111827] text-white",
                expanded ? "px-5 py-4" : "px-4 py-3.5"
              )}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <span className="block h-2.5 w-2.5 rotate-45 rounded-[1.5px] bg-[#e5b84b]" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-semibold leading-tight">
                    Elite Assistant
                  </p>
                  <p className="truncate text-[11.5px] text-[#9ca3af]">
                    Instant answers · themes · callback
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={handleResetConversation}
                    title="Start new conversation"
                    className="cursor-pointer rounded-md px-2 py-1 text-[11.5px] font-medium text-[#d1d5db] transition-colors hover:bg-white/10 hover:text-white"
                  >
                    New
                  </button>
                )}

                {/* Full view (right-side docked panel) toggle */}
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  title={
                    expanded ? "Exit full side view" : "Open full side view"
                  }
                  aria-label={
                    expanded ? "Exit full side view" : "Open full side view"
                  }
                  className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#d1d5db] transition-colors hover:bg-white/10 hover:text-white sm:inline-flex"
                >
                  {expanded ? (
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="4 14 10 14 10 20" />
                      <polyline points="20 10 14 10 14 4" />
                      <line x1="14" x2="21" y1="10" y2="3" />
                      <line x1="3" x2="10" y1="21" y2="14" />
                    </svg>
                  ) : (
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="15 3 21 3 21 9" />
                      <polyline points="9 21 3 21 3 15" />
                      <line x1="21" x2="14" y1="3" y2="10" />
                      <line x1="3" x2="10" y1="21" y2="14" />
                    </svg>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close assistant"
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#d1d5db] transition-colors hover:bg-white/10 hover:text-white"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>
              </div>
            </header>

            {/* Messages */}
            <div
              className={cn(
                "flex flex-1 flex-col gap-4 overflow-y-auto bg-[#f8f9fb]",
                expanded ? "px-6 py-5" : "px-4 py-4"
              )}
            >
              {messages.map((msg) => {
                const isUser = msg.sender === "user";
                return (
                  <div
                    key={msg.id}
                    className={cn(
                      "flex flex-col gap-2.5",
                      isUser ? "items-end" : "items-start"
                    )}
                  >
                    <div
                      className={cn(
                        "whitespace-pre-line rounded-2xl px-4 py-3 text-[13.5px] leading-[1.58]",
                        expanded ? "max-w-[82%]" : "max-w-[90%]",
                        isUser
                          ? "rounded-br-md bg-[#111827] text-white"
                          : "rounded-bl-md border border-[#e5e7eb] bg-white text-[#1f2937] shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                      )}
                    >
                      {msg.text}
                    </div>

                    {/* Inline live theme preview cards */}
                    {msg.themeKeys && msg.themeKeys.length > 0 && (
                      <div
                        className={cn(
                          "grid w-full gap-2",
                          expanded && msg.themeKeys.length >= 2
                            ? "grid-cols-1 sm:grid-cols-2"
                            : "grid-cols-1"
                        )}
                      >
                        {msg.themeKeys.map((key) => {
                          const item = findThemeShowcaseItem(key);
                          if (!item) return null;
                          return (
                            <button
                              key={item.key}
                              type="button"
                              onClick={() => handleOpenTheme(item.key)}
                              className="group flex cursor-pointer items-center justify-between gap-2.5 rounded-xl border border-[#e5e7eb] bg-white px-3.5 py-2.5 text-left transition-colors hover:border-[#111827]"
                            >
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span
                                  className="h-7 w-7 shrink-0 rounded-lg border border-black/10"
                                  style={{
                                    backgroundColor: item.template.colors.heroBg,
                                  }}
                                  aria-hidden="true"
                                />
                                <div className="min-w-0">
                                  <p className="truncate text-[13px] font-semibold text-[#111827]">
                                    {item.template.name}
                                  </p>
                                  <p className="truncate text-[11.5px] text-[#6b7280]">
                                    {item.businessTypeLabel} · Live preview
                                  </p>
                                </div>
                              </div>
                              <span className="shrink-0 text-[12px] font-medium text-[#525866] transition-transform group-hover:translate-x-0.5 group-hover:text-[#111827]">
                                Preview →
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Optional WhatsApp handoff */}
                    {msg.showWhatsApp && waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-8.5 items-center gap-1.5 rounded-lg border border-[#abefc6] bg-[#ecfdf3] px-3.5 text-[12.5px] font-medium text-[#067647] hover:bg-[#d1fae5]"
                      >
                        Chat on WhatsApp ↗
                      </a>
                    )}

                    {/* Quick reply chips (only on latest assistant message) */}
                    {!isUser &&
                      msg.suggestions &&
                      msg.suggestions.length > 0 &&
                      msg.id === messages[messages.length - 1]?.id && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {msg.suggestions.map((chip) => (
                            <button
                              key={chip}
                              type="button"
                              disabled={sending}
                              onClick={() => void sendMessage(chip)}
                              className="cursor-pointer rounded-full border border-[#d1d5db] bg-white px-3 py-1.5 text-[12px] font-medium text-[#374151] transition-colors hover:border-[#111827] hover:text-[#111827] disabled:opacity-50"
                            >
                              {chip}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>
                );
              })}

              {sending && (
                <div className="flex items-start">
                  <div className="rounded-2xl rounded-bl-md border border-[#e5e7eb] bg-white px-4 py-2.5 text-[13px] text-[#6b7280]">
                    Replying…
                  </div>
                </div>
              )}

              {/* Inline lead capture form -> POST /api/public/leads (source: 'chatbot') */}
              {leadOpen && !leadSubmitted && (
                <form
                  onSubmit={handleLeadSubmit}
                  className={cn(
                    "flex flex-col gap-2.5 rounded-xl border border-[#e5e7eb] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
                    expanded && "max-w-[440px]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[13px] font-semibold text-[#111827]">
                      Request a callback
                    </p>
                    <button
                      type="button"
                      onClick={() => setLeadOpen(false)}
                      className="cursor-pointer text-[12px] text-[#6b7280] hover:text-[#111827]"
                    >
                      Later
                    </button>
                  </div>

                  <input
                    type="text"
                    required
                    placeholder="Your name *"
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    className="h-9 rounded-md border border-[#d1d5db] px-3 text-[13px] text-[#111827] placeholder-[#9ca3af] outline-none focus:border-[#111827]"
                  />

                  <input
                    type="tel"
                    required
                    placeholder="Phone / WhatsApp *"
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    className="h-9 rounded-md border border-[#d1d5db] px-3 text-[13px] text-[#111827] placeholder-[#9ca3af] outline-none focus:border-[#111827]"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Business name"
                      value={leadBusinessName}
                      onChange={(e) => setLeadBusinessName(e.target.value)}
                      className="h-9 rounded-md border border-[#d1d5db] px-3 text-[13px] text-[#111827] placeholder-[#9ca3af] outline-none focus:border-[#111827]"
                    />
                    <select
                      aria-label="Business type"
                      value={leadBusinessType}
                      onChange={(e) =>
                        setLeadBusinessType(e.target.value as BusinessTypeOption)
                      }
                      className="h-9 rounded-md border border-[#d1d5db] bg-white px-2.5 text-[13px] text-[#111827] outline-none focus:border-[#111827]"
                    >
                      {BUSINESS_TYPES.map((bt) => (
                        <option key={bt.key} value={bt.key}>
                          {bt.name}
                        </option>
                      ))}
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {leadError && (
                    <p role="alert" className="text-[12px] text-[#b91c1c]">
                      {leadError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={leadSubmitting}
                    className="h-9 cursor-pointer rounded-md bg-[#111827] text-[13px] font-medium text-white hover:bg-[#1f2937] disabled:opacity-60"
                  >
                    {leadSubmitting ? "Saving…" : "Send callback request"}
                  </button>
                </form>
              )}

              <div ref={listEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleFormSubmit}
              className={cn(
                "flex shrink-0 items-center gap-2 border-t border-[#eceef2] bg-white",
                expanded ? "px-5 py-3.5" : "px-3.5 py-3"
              )}
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about themes, pricing, admin…"
                maxLength={500}
                className="h-10 min-w-0 flex-1 rounded-lg border border-[#e5e7eb] bg-[#f8f9fb] px-3.5 text-[13.5px] text-[#111827] placeholder-[#9ca3af] outline-none transition-colors focus:border-[#111827] focus:bg-white"
              />
              <button
                type="submit"
                disabled={!input.trim() || sending}
                aria-label="Send message"
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#111827] text-white transition-colors hover:bg-[#1f2937] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m22 2-7 20-4-9-9-4Z" />
                  <path d="M22 2 11 13" />
                </svg>
              </button>
            </form>
          </section>
        </>
      )}
    </>
  );
}

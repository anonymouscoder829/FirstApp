import { assertRateLimit, getClientIp } from "@/lib/api/rate-limit";
import { apiOk, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { assistantMessageSchema } from "@/lib/api/schemas/public";
import { resolveAssistantReply } from "@/server/assistant/engine";
import { getBackend } from "@/server/db";

function summarizeUserAgent(ua: string | null): string {
  if (!ua) return "";
  const isMobile = /mobile|android|iphone|ipad/i.test(ua);
  const browser = /edg\//i.test(ua)
    ? "Edge"
    : /chrome\//i.test(ua)
      ? "Chrome"
      : /safari\//i.test(ua)
        ? "Safari"
        : /firefox\//i.test(ua)
          ? "Firefox"
          : "Other";
  return `${isMobile ? "Mobile" : "Desktop"} · ${browser}`;
}

export const POST = withApiHandler(async (request: Request) => {
  const ip = getClientIp(request);
  assertRateLimit(`assistant:${ip}`, { maxRequests: 40, windowMs: 5 * 60_000 });

  const body = await parseJsonBody(request, assistantMessageSchema);
  const assistant = resolveAssistantReply(body.message);

  // Store every visitor conversation as a session in DB for future needs
  const { sessionId } = await getBackend().recordChatTurn({
    sessionId: body.sessionId ?? null,
    visitorKey: body.visitorKey,
    sourcePath: body.sourcePath,
    userAgentSummary: summarizeUserAgent(request.headers.get("user-agent")),
    userMessage: body.message,
    assistantMessage: assistant.reply,
    intentKey: assistant.intentKey,
    wasFallback: assistant.wasFallback,
    metadata: assistant.themeKeys ? { themeKeys: assistant.themeKeys } : {},
  });

  return apiOk({
    sessionId,
    ...assistant,
  });
});

import { assertRateLimit, getClientIp } from "@/lib/api/rate-limit";
import { apiCreated, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { createDemoLeadSchema } from "@/lib/api/schemas/public";
import { getBackend } from "@/server/db";

export const POST = withApiHandler(async (request: Request) => {
  const ip = getClientIp(request);
  assertRateLimit(`lead:${ip}`, { maxRequests: 10, windowMs: 10 * 60_000 });

  const body = await parseJsonBody(request, createDemoLeadSchema);
  const lead = await getBackend().createDemoLead(body);

  return apiCreated({
    id: lead.id,
    status: lead.status,
    createdAt: lead.createdAt,
  });
});

import { badRequest } from "@/lib/api/errors";
import { assertRateLimit, getClientIp } from "@/lib/api/rate-limit";
import { apiCreated, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { createCustomerRequestSchema } from "@/lib/api/schemas/public";
import { getBackend } from "@/server/db";

export const POST = withApiHandler(
  async (request: Request, ctx: { params: Promise<{ subdomain: string }> }) => {
    const { subdomain } = await ctx.params;
    const clean = subdomain?.trim().toLowerCase();
    if (!clean || !/^[a-z0-9]([a-z0-9-]{0,48}[a-z0-9])?$/.test(clean)) {
      throw badRequest("Invalid subdomain.");
    }

    const ip = getClientIp(request);
    assertRateLimit(`req:${clean}:${ip}`, { maxRequests: 15, windowMs: 10 * 60_000 });

    const body = await parseJsonBody(request, createCustomerRequestSchema);
    const created = await getBackend().createCustomerRequest(clean, body);

    return apiCreated(created);
  }
);

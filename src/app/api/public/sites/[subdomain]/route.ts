import { badRequest } from "@/lib/api/errors";
import { apiOk, withApiHandler } from "@/lib/api/response";
import { getBackend } from "@/server/db";

export const GET = withApiHandler(
  async (_request: Request, ctx: { params: Promise<{ subdomain: string }> }) => {
    const { subdomain } = await ctx.params;
    const clean = subdomain?.trim().toLowerCase();
    if (!clean || !/^[a-z0-9]([a-z0-9-]{0,48}[a-z0-9])?$/.test(clean)) {
      throw badRequest("Invalid subdomain.");
    }

    const storefront = await getBackend().getPublicStorefrontBySubdomain(clean);
    return apiOk(storefront);
  }
);

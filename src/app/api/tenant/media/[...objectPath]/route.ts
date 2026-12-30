import { badRequest } from "@/lib/api/errors";
import { apiOk, withApiHandler } from "@/lib/api/response";
import { getBackend } from "@/server/db";
import { resolveTenantContext } from "@/server/services/tenant-crud";

export const DELETE = withApiHandler(
  async (request: Request, ctx: { params: Promise<{ objectPath: string[] }> }) => {
    const { tenantId } = await resolveTenantContext(request);
    const { objectPath } = await ctx.params;
    const joined = (objectPath ?? []).join("/").trim();
    if (!joined) {
      throw badRequest("Media object path is required.");
    }
    await getBackend().deleteTenantMedia(tenantId, joined);
    return apiOk({ deletedPath: joined });
  }
);

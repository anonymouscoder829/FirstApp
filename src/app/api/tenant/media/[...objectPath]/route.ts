import { badRequest } from "@/lib/api/errors";
import { apiOk, withApiHandler } from "@/lib/api/response";
import {
  assertSameOrigin,
  validateTenantMediaPath,
} from "@/lib/api/security";
import { getBackend } from "@/server/db";
import { assertTenantWritable } from "@/server/security/capabilities";
import { resolveTenantContext } from "@/server/services/tenant-crud";

export const DELETE = withApiHandler(
  async (request: Request, ctx: { params: Promise<{ objectPath: string[] }> }) => {
    assertSameOrigin(request);
    const { tenantId, isImpersonating } = await resolveTenantContext(request);
    await assertTenantWritable(tenantId, isImpersonating);

    const { objectPath } = await ctx.params;
    const joined = (objectPath ?? []).join("/").trim();
    if (!joined) {
      throw badRequest("Media object path is required.");
    }

    const safePath = validateTenantMediaPath(tenantId, joined);
    await getBackend().deleteTenantMedia(tenantId, safePath);
    return apiOk({ deletedPath: safePath });
  }
);

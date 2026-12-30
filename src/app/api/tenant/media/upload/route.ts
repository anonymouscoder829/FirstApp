import { badRequest } from "@/lib/api/errors";
import { assertRateLimit } from "@/lib/api/rate-limit";
import { apiCreated, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/security";
import { mediaFolderSchema } from "@/lib/api/schemas/tenant";
import { getBackend } from "@/server/db";
import {
  assertTenantCanManageSection,
  mapMediaFolderToSectionKey,
} from "@/server/security/capabilities";
import { resolveTenantContext } from "@/server/services/tenant-crud";

export const POST = withApiHandler(async (request: Request) => {
  assertSameOrigin(request);
  const { tenantId, isImpersonating } = await resolveTenantContext(request);

  assertRateLimit(`upload:${tenantId}`, { maxRequests: 25, windowMs: 60_000 });

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    throw badRequest("Expected multipart/form-data upload.");
  }

  const file = formData.get("file");
  const folderRaw = formData.get("folder");

  if (!(file instanceof File)) {
    throw badRequest("Missing image file field.");
  }

  const parsedFolder = mediaFolderSchema.safeParse(
    typeof folderRaw === "string" ? folderRaw : "gallery"
  );
  if (!parsedFolder.success) {
    throw badRequest("Invalid media folder.");
  }

  // Zero UI/API contradiction: block uploads for sections disabled by Superadmin!
  const sectionKey = mapMediaFolderToSectionKey(parsedFolder.data);
  if (!sectionKey) {
    throw badRequest("Invalid media folder.");
  }
  await assertTenantCanManageSection(tenantId, sectionKey, {
    isImpersonating,
  });

  const result = await getBackend().uploadTenantMedia(
    tenantId,
    parsedFolder.data,
    file
  );

  return apiCreated(result);
});

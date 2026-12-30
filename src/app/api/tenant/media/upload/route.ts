import { badRequest } from "@/lib/api/errors";
import { apiCreated, withApiHandler } from "@/lib/api/response";
import { mediaFolderSchema } from "@/lib/api/schemas/tenant";
import { getBackend } from "@/server/db";
import { resolveTenantContext } from "@/server/services/tenant-crud";

export const POST = withApiHandler(async (request: Request) => {
  const { tenantId } = await resolveTenantContext(request);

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

  const result = await getBackend().uploadTenantMedia(
    tenantId,
    parsedFolder.data,
    file
  );

  return apiCreated(result);
});

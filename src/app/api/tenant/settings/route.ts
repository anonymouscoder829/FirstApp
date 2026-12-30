import { apiOk, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { updateTenantSettingsSchema } from "@/lib/api/schemas/tenant";
import { getBackend } from "@/server/db";
import { resolveTenantContext } from "@/server/services/tenant-crud";

export const PATCH = withApiHandler(async (request: Request) => {
  const { tenantId } = await resolveTenantContext(request);
  const body = await parseJsonBody(request, updateTenantSettingsSchema);

  const patch: Record<string, unknown> = {};
  if (body.businessName !== undefined) patch.business_name = body.businessName;
  if (body.announcement !== undefined) patch.announcement_text = body.announcement;
  if (body.announcementEnabled !== undefined) {
    patch.announcement_enabled = body.announcementEnabled;
  }
  if (body.slideshowIntervalSec !== undefined) {
    patch.slideshow_interval_sec = body.slideshowIntervalSec;
  }
  if (body.logoText !== undefined) patch.logo_text = body.logoText;
  if (body.primaryLogoUrl !== undefined) patch.primary_logo_url = body.primaryLogoUrl;
  if (body.headerLogoUrl !== undefined) patch.header_logo_url = body.headerLogoUrl;
  if (body.faviconUrl !== undefined) patch.favicon_url = body.faviconUrl;
  if (body.googlePlaceId !== undefined) patch.google_place_id = body.googlePlaceId;
  if (body.googleConnected !== undefined) patch.google_connected = body.googleConnected;
  if (body.seo !== undefined) patch.seo = body.seo;

  const updated = await getBackend().updateTenantSettings(tenantId, patch);
  return apiOk(updated);
});

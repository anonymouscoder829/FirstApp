import { apiOk, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/security";
import { updateTenantSettingsSchema } from "@/lib/api/schemas/tenant";
import { getBackend } from "@/server/db";
import {
  assertTenantCanManageSection,
  assertTenantWritable,
} from "@/server/security/capabilities";
import {
  resolveTenantContext,
  revalidateTenantSite,
} from "@/server/services/tenant-crud";

export const PATCH = withApiHandler(async (request: Request) => {
  assertSameOrigin(request);
  const { tenantId, isImpersonating } = await resolveTenantContext(request);
  const body = await parseJsonBody(request, updateTenantSettingsSchema);
  const caps = await assertTenantWritable(tenantId, isImpersonating);

  // Enforce Layer A / Layer B capability checks per setting group
  if (body.announcement !== undefined || body.announcementEnabled !== undefined) {
    await assertTenantCanManageSection(tenantId, "announcement", { isImpersonating });
  }
  if (body.slideshowIntervalSec !== undefined) {
    await assertTenantCanManageSection(tenantId, "hero", { isImpersonating });
  }
  if (body.googlePlaceId !== undefined || body.googleConnected !== undefined) {
    await assertTenantCanManageSection(tenantId, "reviews", { isImpersonating });
  }

  const patch: Record<string, unknown> = {};
  if (body.businessName !== undefined) patch.business_name = body.businessName;
  if (body.adminLocale !== undefined) patch.admin_locale = body.adminLocale;
  if (body.adminTourCompleted !== undefined) {
    patch.admin_tour_completed_at = body.adminTourCompleted
      ? new Date().toISOString()
      : null;
  }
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
  revalidateTenantSite(caps.subdomain);
  return apiOk(updated);
});

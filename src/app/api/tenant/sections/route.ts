import { forbidden } from "@/lib/api/errors";
import { apiOk, parseJsonBody, withApiHandler } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/security";
import { bulkUpdateSectionsSchema } from "@/lib/api/schemas/tenant";
import { getBackend } from "@/server/db";
import { assertTenantWritable } from "@/server/security/capabilities";
import {
  resolveTenantContext,
  revalidateTenantSite,
} from "@/server/services/tenant-crud";

export const PUT = withApiHandler(async (request: Request) => {
  assertSameOrigin(request);
  const { tenantId, isImpersonating } = await resolveTenantContext(request);
  const caps = await assertTenantWritable(tenantId, isImpersonating);
  const body = await parseJsonBody(request, bulkUpdateSectionsSchema);

  // Enforce Layer A strictly: reject unknown/disabled sections & keep required sections ON
  const sanitized = body.sections.map((section) => {
    if (!caps.enabledSections.has(section.sectionKey)) {
      throw forbidden(
        `Section "${section.sectionKey}" is not enabled for your website.`
      );
    }
    const isRequired = caps.requiredSections.has(section.sectionKey);
    return {
      ...section,
      enabled: isRequired ? true : section.enabled,
    };
  });

  const sections = await getBackend().replaceTenantSections(tenantId, sanitized);
  revalidateTenantSite(caps.subdomain);
  return apiOk(sections);
});

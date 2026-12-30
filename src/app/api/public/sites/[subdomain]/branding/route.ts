import { badRequest, notFound } from "@/lib/api/errors";
import { apiOk, withApiHandler } from "@/lib/api/response";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Lightweight, non-sensitive public branding endpoint used by `<slug>.elite.com/admin`
 * so the sign-in screen automatically matches the tenant's ONE assigned theme,
 * business name, and logo even BEFORE authentication.
 */
export const GET = withApiHandler(
  async (_request: Request, ctx: { params: Promise<{ subdomain: string }> }) => {
    const { subdomain } = await ctx.params;
    const clean = subdomain?.trim().toLowerCase();
    if (!clean || !/^[a-z0-9]([a-z0-9-]{0,48}[a-z0-9])?$/.test(clean)) {
      throw badRequest("Invalid subdomain.");
    }

    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("tenants")
      .select(
        "subdomain, business_name, logo_text, primary_logo_url, header_logo_url, status, admin_locale, business_types(key), themes(slug)"
      )
      .eq("subdomain", clean)
      .maybeSingle();

    if (error || !data) {
      throw notFound("This business portal does not exist.");
    }

    const btJoin = data.business_types as
      | { key?: string }
      | Array<{ key?: string }>
      | null;
    const thJoin = data.themes as
      | { slug?: string }
      | Array<{ slug?: string }>
      | null;

    return apiOk({
      subdomain: String(data.subdomain),
      businessName: String(data.business_name),
      logoText: String(data.logo_text || data.business_name),
      primaryLogoUrl: data.primary_logo_url ? String(data.primary_logo_url) : null,
      headerLogoUrl: data.header_logo_url ? String(data.header_logo_url) : null,
      status: String(data.status) as "trial" | "active" | "inactive",
      adminLocale: String(data.admin_locale ?? "en"),
      businessType: Array.isArray(btJoin) ? btJoin[0]?.key ?? "bakery" : btJoin?.key ?? "bakery",
      themeSlug: Array.isArray(thJoin) ? thJoin[0]?.slug ?? "" : thJoin?.slug ?? "",
    });
  }
);

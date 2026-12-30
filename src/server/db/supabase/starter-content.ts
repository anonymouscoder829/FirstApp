import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

interface CloneStarterParams {
  tenantId: string;
  businessTypeKey: string;
  businessName: string;
  enabledSectionKeys: Set<string>;
}

function personalizeText(
  text: string | null | undefined,
  demoName: string,
  newName: string
): string {
  if (!text) return "";
  let out = text;
  if (demoName && demoName !== newName) {
    out = out.replaceAll(demoName, newName);
  }
  return out;
}

function isoDateOffset(daysFromToday: number): string {
  return new Date(Date.now() + daysFromToday * 86_400_000)
    .toISOString()
    .slice(0, 10);
}

/**
 * Clones REAL editable starter content from `demo-<businessTypeKey>` into a
 * newly created tenant so their paid site looks complete on day one.
 *
 * Strict safety rules:
 * - Only clones sections enabled for this tenant's business type (Layer A).
 * - NEVER clones `reviews` (kept empty — site shows honest "0 reviews" state).
 * - NEVER clones `requests`, `payments`, `audit_log`, or demo contact info
 *   (phone, email, street address, map URL, social links stay the tenant's own).
 * - Safe to run once per new tenant; marks `metadata.hasStarterContent = true`.
 */
export async function cloneStarterContentFromDemo(
  admin: SupabaseClient,
  params: CloneStarterParams
): Promise<{ hours: string; orderCutoffNote: string } | null> {
  const { tenantId, businessTypeKey, businessName, enabledSectionKeys } = params;

  const { data: demoTenant } = await admin
    .from("tenants")
    .select(
      "id, business_name, announcement_text, announcement_enabled, slideshow_interval_sec, seo"
    )
    .eq("subdomain", `demo-${businessTypeKey.trim().toLowerCase()}`)
    .eq("is_demo", true)
    .maybeSingle();

  if (!demoTenant?.id) return null;

  const demoId = String(demoTenant.id);
  const demoName = String(demoTenant.business_name ?? "");
  const today = isoDateOffset(0);
  const nextMonth = isoDateOffset(30);

  // Copy announcement / slideshow speed / SEO description onto the new tenant row
  const tenantUpdate: Record<string, unknown> = {
    slideshow_interval_sec: Number(demoTenant.slideshow_interval_sec ?? 5),
    metadata: { hasStarterContent: true },
  };
  if (enabledSectionKeys.has("announcement")) {
    tenantUpdate.announcement_text = personalizeText(
      String(demoTenant.announcement_text ?? ""),
      demoName,
      businessName
    );
    tenantUpdate.announcement_enabled = Boolean(demoTenant.announcement_enabled);
  }
  if (demoTenant.seo && typeof demoTenant.seo === "object") {
    const demoSeo = demoTenant.seo as Record<string, unknown>;
    if (typeof demoSeo.description === "string" && demoSeo.description.trim()) {
      tenantUpdate.seo = {
        description: personalizeText(demoSeo.description, demoName, businessName),
      };
    }
  }
  await admin.from("tenants").update(tenantUpdate).eq("id", tenantId);

  // Fetch all clonable starter tables from the demo tenant in parallel
  const [
    demoBranchRes,
    slidesRes,
    highlightsRes,
    catsRes,
    itemsRes,
    scheduleRes,
    galleryRes,
    teamRes,
    aboutRes,
    faqsRes,
  ] = await Promise.all([
    admin
      .from("branches")
      .select("hours, order_cutoff_note")
      .eq("tenant_id", demoId)
      .eq("is_primary", true)
      .maybeSingle(),
    enabledSectionKeys.has("hero")
      ? admin
          .from("slides")
          .select("device, eyebrow, title, subtitle, cta_label, gradient, image_url, position, enabled")
          .eq("tenant_id", demoId)
          .order("position")
      : Promise.resolve({ data: [] }),
    enabledSectionKeys.has("highlights")
      ? admin
          .from("highlights")
          .select("title, body, price_tag, image_url, position, enabled")
          .eq("tenant_id", demoId)
          .order("position")
      : Promise.resolve({ data: [] }),
    enabledSectionKeys.has("catalogue")
      ? admin
          .from("catalogue_categories")
          .select("id, name, slug, position")
          .eq("tenant_id", demoId)
          .order("position")
      : Promise.resolve({ data: [] }),
    enabledSectionKeys.has("catalogue")
      ? admin
          .from("catalogue_items")
          .select(
            "category_id, category_name, name, price_display, price_numeric, description, badge, image_url, tags, attributes, available, position"
          )
          .eq("tenant_id", demoId)
          .order("position")
      : Promise.resolve({ data: [] }),
    enabledSectionKeys.has("schedule")
      ? admin
          .from("schedule_entries")
          .select("day_or_label, time_range, detail, attributes, position, enabled")
          .eq("tenant_id", demoId)
          .order("position")
      : Promise.resolve({ data: [] }),
    enabledSectionKeys.has("gallery")
      ? admin
          .from("gallery_items")
          .select("kind, category, title, media_url, thumbnail_url, tint, position, enabled")
          .eq("tenant_id", demoId)
          .order("position")
      : Promise.resolve({ data: [] }),
    enabledSectionKeys.has("team")
      ? admin
          .from("team_members")
          .select("name, role, bio, photo_url, visible, position")
          .eq("tenant_id", demoId)
          .order("position")
      : Promise.resolve({ data: [] }),
    enabledSectionKeys.has("about")
      ? admin
          .from("about_blocks")
          .select("block_type, content, media_url, position")
          .eq("tenant_id", demoId)
          .order("position")
      : Promise.resolve({ data: [] }),
    enabledSectionKeys.has("faq")
      ? admin
          .from("faqs")
          .select("question, answer, position, enabled")
          .eq("tenant_id", demoId)
          .order("position")
      : Promise.resolve({ data: [] }),
  ]);

  // Clone catalogue categories first to map old category_id -> new category_id
  const catIdMap = new Map<string, string>();
  if (catsRes.data && catsRes.data.length > 0) {
    const newCats = catsRes.data.map((c) => ({
      tenant_id: tenantId,
      name: String(c.name),
      slug: String(c.slug),
      position: Number(c.position ?? 0),
    }));
    const { data: insertedCats } = await admin
      .from("catalogue_categories")
      .insert(newCats)
      .select("id, slug");
    if (insertedCats) {
      const slugToNewId = new Map(
        insertedCats.map((r) => [String(r.slug), String(r.id)])
      );
      for (const oldCat of catsRes.data) {
        const mapped = slugToNewId.get(String(oldCat.slug));
        if (mapped) catIdMap.set(String(oldCat.id), mapped);
      }
    }
  }

  // Insert all remaining starter tables in parallel (uniform keys per PostgREST rules!)
  const writes: PromiseLike<unknown>[] = [];

  if (slidesRes.data && slidesRes.data.length > 0) {
    writes.push(
      admin.from("slides").insert(
        slidesRes.data.map((s) => ({
          tenant_id: tenantId,
          device: s.device,
          eyebrow: String(s.eyebrow ?? ""),
          title: personalizeText(String(s.title ?? ""), demoName, businessName),
          subtitle: personalizeText(String(s.subtitle ?? ""), demoName, businessName),
          cta_label: String(s.cta_label ?? "Explore"),
          gradient: String(s.gradient ?? ""),
          image_url: s.image_url ?? null,
          position: Number(s.position ?? 0),
          enabled: Boolean(s.enabled),
        }))
      )
    );
  }

  if (highlightsRes.data && highlightsRes.data.length > 0) {
    writes.push(
      admin.from("highlights").insert(
        highlightsRes.data.map((h) => ({
          tenant_id: tenantId,
          title: personalizeText(String(h.title ?? ""), demoName, businessName),
          body: personalizeText(String(h.body ?? ""), demoName, businessName),
          price_tag: h.price_tag ?? null,
          image_url: h.image_url ?? null,
          active_from: today,
          active_to: nextMonth,
          position: Number(h.position ?? 0),
          enabled: Boolean(h.enabled),
        }))
      )
    );
  }

  if (itemsRes.data && itemsRes.data.length > 0) {
    writes.push(
      admin.from("catalogue_items").insert(
        itemsRes.data.map((item) => ({
          tenant_id: tenantId,
          category_id: item.category_id
            ? catIdMap.get(String(item.category_id)) ?? null
            : null,
          category_name: String(item.category_name ?? "General"),
          name: String(item.name ?? ""),
          price_display: String(item.price_display ?? ""),
          price_numeric: item.price_numeric ?? null,
          description: personalizeText(
            String(item.description ?? ""),
            demoName,
            businessName
          ),
          badge: item.badge ?? null,
          image_url: item.image_url ?? null,
          tags: Array.isArray(item.tags) ? item.tags : [],
          attributes: (item.attributes ?? {}) as Record<string, unknown>,
          available: Boolean(item.available),
          position: Number(item.position ?? 0),
        }))
      )
    );
  }

  if (scheduleRes.data && scheduleRes.data.length > 0) {
    writes.push(
      admin.from("schedule_entries").insert(
        scheduleRes.data.map((sc) => ({
          tenant_id: tenantId,
          day_or_label: String(sc.day_or_label ?? ""),
          time_range: String(sc.time_range ?? ""),
          detail: personalizeText(String(sc.detail ?? ""), demoName, businessName),
          attributes: (sc.attributes ?? {}) as Record<string, unknown>,
          position: Number(sc.position ?? 0),
          enabled: Boolean(sc.enabled),
        }))
      )
    );
  }

  if (galleryRes.data && galleryRes.data.length > 0) {
    writes.push(
      admin.from("gallery_items").insert(
        galleryRes.data.map((g) => ({
          tenant_id: tenantId,
          kind: g.kind,
          category: String(g.category ?? "Featured"),
          title: String(g.title ?? ""),
          media_url: g.media_url ?? null,
          thumbnail_url: g.thumbnail_url ?? null,
          tint: String(g.tint ?? ""),
          position: Number(g.position ?? 0),
          enabled: Boolean(g.enabled),
        }))
      )
    );
  }

  if (teamRes.data && teamRes.data.length > 0) {
    writes.push(
      admin.from("team_members").insert(
        teamRes.data.map((tm) => ({
          tenant_id: tenantId,
          name: String(tm.name ?? ""),
          role: String(tm.role ?? ""),
          bio: personalizeText(String(tm.bio ?? ""), demoName, businessName),
          photo_url: tm.photo_url ?? null,
          visible: Boolean(tm.visible),
          position: Number(tm.position ?? 0),
        }))
      )
    );
  }

  if (aboutRes.data && aboutRes.data.length > 0) {
    writes.push(
      admin.from("about_blocks").insert(
        aboutRes.data.map((ab) => ({
          tenant_id: tenantId,
          block_type: ab.block_type,
          content: personalizeText(String(ab.content ?? ""), demoName, businessName),
          media_url: ab.media_url ?? null,
          position: Number(ab.position ?? 0),
        }))
      )
    );
  }

  if (faqsRes.data && faqsRes.data.length > 0) {
    writes.push(
      admin.from("faqs").insert(
        faqsRes.data.map((f) => ({
          tenant_id: tenantId,
          question: personalizeText(String(f.question ?? ""), demoName, businessName),
          answer: personalizeText(String(f.answer ?? ""), demoName, businessName),
          position: Number(f.position ?? 0),
          enabled: Boolean(f.enabled),
        }))
      )
    );
  }

  if (writes.length > 0) {
    await Promise.all(writes);
  }

  return {
    hours: String(demoBranchRes.data?.hours ?? ""),
    orderCutoffNote: String(demoBranchRes.data?.order_cutoff_note ?? ""),
  };
}

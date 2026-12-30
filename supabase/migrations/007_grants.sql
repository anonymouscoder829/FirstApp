-- ============================================================================
-- Migration 007: Explicit Least-Privilege Table Grants
--
-- PostgreSQL requires BOTH table-level GRANT privileges AND matching RLS
-- policies. Newer Supabase Postgres 17 projects do not auto-grant table access
-- on tables created via SQL migrations, causing 42501 "permission denied for
-- table ..." errors even when RLS policies exist.
-- ============================================================================

grant usage on schema public to anon, authenticated, service_role;

-- Service role (server-only backend adapter)
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;

-- Public (anon): read-only on catalog & public site content; insert-only on leads/requests
grant select on
  public.business_types,
  public.plan_tiers,
  public.themes,
  public.features,
  public.tier_features,
  public.tenants,
  public.tenant_modules,
  public.tenant_sections,
  public.slides,
  public.catalogue_categories,
  public.catalogue_items,
  public.highlights,
  public.schedule_entries,
  public.team_members,
  public.gallery_items,
  public.about_blocks,
  public.faqs,
  public.branches,
  public.reviews
to anon;

grant insert on
  public.demo_leads,
  public.requests
to anon;

-- Authenticated users (strictly gated by RLS policies + 004_tenant_guard trigger)
grant select, insert, update, delete on
  public.business_types,
  public.plan_tiers,
  public.themes,
  public.features,
  public.tier_features,
  public.tenants,
  public.profiles,
  public.tenant_feature_overrides,
  public.tenant_modules,
  public.payments,
  public.demo_leads,
  public.tenant_sections,
  public.slides,
  public.catalogue_categories,
  public.catalogue_items,
  public.highlights,
  public.schedule_entries,
  public.team_members,
  public.gallery_items,
  public.about_blocks,
  public.faqs,
  public.branches,
  public.reviews,
  public.requests
to authenticated;

-- Append-only audit log for authenticated platform admins (RLS enforced)
grant select, insert on public.audit_log to authenticated;

-- Effective feature helper view
grant select on public.tenant_effective_features to authenticated;

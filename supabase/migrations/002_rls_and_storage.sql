-- ============================================================================
-- Migration 002: Row Level Security (RLS), Private Helpers & Storage Bucket
--
-- Security checklist followed:
--   - RLS enabled on EVERY table in public.
--   - No deprecated auth.role() calls; uses explicit TO anon / TO authenticated.
--   - SECURITY DEFINER helper functions live in non-exposed `private` schema,
--     with `set search_path = ''` and explicit (select auth.uid()) lookups.
--   - Every UPDATE policy includes both USING and WITH CHECK.
--   - Storage bucket `tenant-media` grants INSERT + SELECT + UPDATE + DELETE
--     scoped strictly to `<tenant_id>/*` (or superuser/support).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Private Authorization Helper Functions
-- ----------------------------------------------------------------------------

create or replace function private.current_user_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles p
  where p.id = (select auth.uid())
    and p.active = true
  limit 1;
$$;

create or replace function private.current_tenant_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.tenant_id
  from public.profiles p
  where p.id = (select auth.uid())
    and p.active = true
  limit 1;
$$;

create or replace function private.is_superuser()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(private.current_user_role() = 'superuser', false);
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(private.current_user_role() in ('superuser', 'support'), false);
$$;

create or replace function private.can_manage_tenant(target_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    private.is_admin() or private.current_tenant_id() = target_tenant_id,
    false
  );
$$;

create or replace function private.is_public_tenant(target_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.tenants t
    where t.id = target_tenant_id
      and t.status in ('trial', 'active')
  );
$$;

grant usage on schema private to anon, authenticated;
grant execute on function private.current_user_role() to anon, authenticated;
grant execute on function private.current_tenant_id() to anon, authenticated;
grant execute on function private.is_superuser() to anon, authenticated;
grant execute on function private.is_admin() to anon, authenticated;
grant execute on function private.can_manage_tenant(uuid) to anon, authenticated;
grant execute on function private.is_public_tenant(uuid) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. Effective Tenant Feature Helper View (security_invoker = true)
-- ----------------------------------------------------------------------------

create or replace view public.tenant_effective_features
with (security_invoker = true)
as
select
  t.id as tenant_id,
  f.key as feature_key,
  f.label as feature_label,
  coalesce(tfo.enabled, tf.enabled, false) as enabled,
  (tfo.tenant_id is not null) as is_override
from public.tenants t
cross join public.features f
left join public.tier_features tf
  on tf.plan_tier = t.plan_tier and tf.feature_key = f.key
left join public.tenant_feature_overrides tfo
  on tfo.tenant_id = t.id and tfo.feature_key = f.key;

grant select on public.tenant_effective_features to authenticated;

-- ----------------------------------------------------------------------------
-- 3. Enable RLS on ALL Public Tables
-- ----------------------------------------------------------------------------

alter table public.business_types enable row level security;
alter table public.plan_tiers enable row level security;
alter table public.themes enable row level security;
alter table public.features enable row level security;
alter table public.tier_features enable row level security;
alter table public.tenants enable row level security;
alter table public.profiles enable row level security;
alter table public.tenant_feature_overrides enable row level security;
alter table public.tenant_modules enable row level security;
alter table public.payments enable row level security;
alter table public.demo_leads enable row level security;
alter table public.audit_log enable row level security;
alter table public.tenant_sections enable row level security;
alter table public.slides enable row level security;
alter table public.catalogue_categories enable row level security;
alter table public.catalogue_items enable row level security;
alter table public.highlights enable row level security;
alter table public.schedule_entries enable row level security;
alter table public.team_members enable row level security;
alter table public.gallery_items enable row level security;
alter table public.about_blocks enable row level security;
alter table public.faqs enable row level security;
alter table public.branches enable row level security;
alter table public.reviews enable row level security;
alter table public.requests enable row level security;

-- ----------------------------------------------------------------------------
-- 4. Platform Catalog Policies (public read active, superuser manage)
-- ----------------------------------------------------------------------------

create policy "catalog_public_read_business_types" on public.business_types
  for select to anon, authenticated using (is_active = true or private.is_admin());
create policy "catalog_superuser_write_business_types" on public.business_types
  for all to authenticated using (private.is_superuser()) with check (private.is_superuser());

create policy "catalog_public_read_plan_tiers" on public.plan_tiers
  for select to anon, authenticated using (is_active = true or private.is_admin());
create policy "catalog_superuser_write_plan_tiers" on public.plan_tiers
  for all to authenticated using (private.is_superuser()) with check (private.is_superuser());

create policy "catalog_public_read_themes" on public.themes
  for select to anon, authenticated using (is_active = true or private.is_admin());
create policy "catalog_superuser_write_themes" on public.themes
  for all to authenticated using (private.is_superuser()) with check (private.is_superuser());

create policy "catalog_public_read_features" on public.features
  for select to anon, authenticated using (is_active = true or private.is_admin());
create policy "catalog_superuser_write_features" on public.features
  for all to authenticated using (private.is_superuser()) with check (private.is_superuser());

create policy "catalog_read_tier_features" on public.tier_features
  for select to anon, authenticated using (true);
create policy "catalog_superuser_write_tier_features" on public.tier_features
  for all to authenticated using (private.is_superuser()) with check (private.is_superuser());

-- ----------------------------------------------------------------------------
-- 5. Tenants & Profiles Policies
-- ----------------------------------------------------------------------------

-- Public visitors can read only trial/active tenant metadata (never inactive/internal fields via API projection)
create policy "tenants_public_read_live" on public.tenants
  for select to anon
  using (status in ('trial', 'active'));

create policy "tenants_auth_select" on public.tenants
  for select to authenticated
  using (private.is_admin() or id = private.current_tenant_id());

create policy "tenants_superuser_insert" on public.tenants
  for insert to authenticated
  with check (private.is_superuser());

create policy "tenants_update_scoped" on public.tenants
  for update to authenticated
  using (private.is_admin() or id = private.current_tenant_id())
  with check (private.is_admin() or id = private.current_tenant_id());

create policy "tenants_superuser_delete" on public.tenants
  for delete to authenticated
  using (private.is_superuser());

-- Profiles
create policy "profiles_select_own_or_admin" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or private.is_admin());

create policy "profiles_superuser_insert" on public.profiles
  for insert to authenticated
  with check (private.is_superuser());

create policy "profiles_update_own_or_superuser" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) or private.is_superuser())
  with check (
    private.is_superuser()
    or (id = (select auth.uid()) and role = private.current_user_role() and tenant_id is not distinct from private.current_tenant_id())
  );

create policy "profiles_superuser_delete" on public.profiles
  for delete to authenticated
  using (private.is_superuser());

-- Tenant feature overrides & pluggable modules
create policy "feature_overrides_select" on public.tenant_feature_overrides
  for select to authenticated
  using (private.can_manage_tenant(tenant_id));
create policy "feature_overrides_superuser_write" on public.tenant_feature_overrides
  for all to authenticated
  using (private.is_superuser()) with check (private.is_superuser());

create policy "tenant_modules_select" on public.tenant_modules
  for select to anon, authenticated
  using (private.is_public_tenant(tenant_id) or private.can_manage_tenant(tenant_id));
create policy "tenant_modules_superuser_write" on public.tenant_modules
  for all to authenticated
  using (private.is_superuser()) with check (private.is_superuser());

-- ----------------------------------------------------------------------------
-- 6. Operations: Payments, Demo Leads & Audit Log
-- ----------------------------------------------------------------------------

create policy "payments_select" on public.payments
  for select to authenticated
  using (private.is_admin() or tenant_id = private.current_tenant_id());
create policy "payments_admin_insert" on public.payments
  for insert to authenticated
  with check (private.is_admin());
create policy "payments_superuser_update" on public.payments
  for update to authenticated
  using (private.is_superuser()) with check (private.is_superuser());
create policy "payments_superuser_delete" on public.payments
  for delete to authenticated
  using (private.is_superuser());

-- Public marketing form can submit demo_leads; only admins can read/manage
create policy "demo_leads_public_insert" on public.demo_leads
  for insert to anon, authenticated
  with check (char_length(trim(name)) > 0 and char_length(trim(phone)) >= 6);
create policy "demo_leads_admin_select" on public.demo_leads
  for select to authenticated
  using (private.is_admin());
create policy "demo_leads_admin_update" on public.demo_leads
  for update to authenticated
  using (private.is_admin()) with check (private.is_admin());
create policy "demo_leads_superuser_delete" on public.demo_leads
  for delete to authenticated
  using (private.is_superuser());

-- Audit log is append-only for admins; readable by superuser & support
create policy "audit_log_admin_select" on public.audit_log
  for select to authenticated
  using (private.is_admin());
create policy "audit_log_admin_insert" on public.audit_log
  for insert to authenticated
  with check (private.is_admin());

-- ----------------------------------------------------------------------------
-- 7. Tenant Website Content Tables (Uniform Strict tenant_id Policies)
-- ----------------------------------------------------------------------------

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'tenant_sections',
    'slides',
    'catalogue_categories',
    'catalogue_items',
    'highlights',
    'schedule_entries',
    'team_members',
    'gallery_items',
    'about_blocks',
    'faqs',
    'branches',
    'reviews'
  ]
  loop
    execute format(
      'create policy %I on public.%I for select to anon, authenticated using (private.is_public_tenant(tenant_id) or private.can_manage_tenant(tenant_id));',
      tbl || '_public_or_owner_select', tbl
    );
    execute format(
      'create policy %I on public.%I for insert to authenticated with check (private.can_manage_tenant(tenant_id));',
      tbl || '_owner_insert', tbl
    );
    execute format(
      'create policy %I on public.%I for update to authenticated using (private.can_manage_tenant(tenant_id)) with check (private.can_manage_tenant(tenant_id));',
      tbl || '_owner_update', tbl
    );
    execute format(
      'create policy %I on public.%I for delete to authenticated using (private.can_manage_tenant(tenant_id));',
      tbl || '_owner_delete', tbl
    );
  end loop;
end;
$$;

-- Customer requests: public INSERT for live tenants only; SELECT/UPDATE/DELETE scoped to owner/admin
create policy "requests_public_insert" on public.requests
  for insert to anon, authenticated
  with check (
    private.is_public_tenant(tenant_id)
    and char_length(trim(customer_name)) > 0
    and char_length(trim(phone)) >= 6
  );

create policy "requests_owner_select" on public.requests
  for select to authenticated
  using (private.can_manage_tenant(tenant_id));

create policy "requests_owner_update" on public.requests
  for update to authenticated
  using (private.can_manage_tenant(tenant_id))
  with check (private.can_manage_tenant(tenant_id));

create policy "requests_owner_delete" on public.requests
  for delete to authenticated
  using (private.can_manage_tenant(tenant_id));

-- ----------------------------------------------------------------------------
-- 8. Storage Bucket: `tenant-media` (Permanent public URLs + scoped writes)
--    Folder convention: <tenant_id>/logos/..., <tenant_id>/slides/..., <tenant_id>/gallery/...
-- ----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'tenant-media',
  'tenant-media',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

create policy "tenant_media_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'tenant-media');

create policy "tenant_media_scoped_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'tenant-media'
    and (
      private.is_admin()
      or (storage.foldername(name))[1] = private.current_tenant_id()::text
    )
  );

create policy "tenant_media_scoped_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'tenant-media'
    and (
      private.is_admin()
      or (storage.foldername(name))[1] = private.current_tenant_id()::text
    )
  )
  with check (
    bucket_id = 'tenant-media'
    and (
      private.is_admin()
      or (storage.foldername(name))[1] = private.current_tenant_id()::text
    )
  );

create policy "tenant_media_scoped_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'tenant-media'
    and (
      private.is_admin()
      or (storage.foldername(name))[1] = private.current_tenant_id()::text
    )
  );

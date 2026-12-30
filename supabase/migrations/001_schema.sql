-- ============================================================================
-- Elite Multi-Niche Subdomain Website Platform
-- Migration 001: Core Schema (PostgreSQL / Supabase)
--
-- Design principles:
--   1. Future-proof & pluggable: business_types and plan_tiers are tables
--      (never hardcoded enums), so adding a niche or tier needs zero DDL changes.
--   2. Strict tenant_id isolation: every tenant-owned table includes
--      tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE
--      plus an explicit index.
--   3. Cross-tenant FK safety: composite unique (tenant_id, id) prevents an item
--      from ever referencing a category owned by another tenant.
--   4. Flexible extension points: jsonb columns (attributes, payload, settings,
--      metadata, seo) + tenant_modules table + Phase 2 scheduled_for column.
-- ============================================================================

-- Non-exposed internal schema for SECURITY DEFINER RLS helpers & triggers
create schema if not exists private;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. Platform Catalog & Configuration Tables
-- ----------------------------------------------------------------------------

create table public.business_types (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z][a-z0-9_]{1,31}$'),
  name text not null,
  description text not null default '',
  primary_cta text not null,
  labels jsonb not null default '{}'::jsonb,
  default_section_order jsonb not null default '[]'::jsonb,
  catalogue_field_schema jsonb not null default '{}'::jsonb,
  request_form_schema jsonb not null default '{}'::jsonb,
  bespoke_modules jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.plan_tiers (
  key text primary key check (key ~ '^[a-z][a-z0-9_]{1,24}$'),
  name text not null,
  tagline text not null default '',
  rank integer not null unique,
  monthly_price_inr numeric(12,2) check (monthly_price_inr is null or monthly_price_inr >= 0),
  yearly_price_inr numeric(12,2) check (yearly_price_inr is null or yearly_price_inr >= 0),
  default_storage_limit_mb integer not null default 250 check (default_storage_limit_mb > 0),
  badge text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.themes (
  id uuid primary key default gen_random_uuid(),
  business_type_id uuid not null references public.business_types(id) on delete restrict,
  slug text not null check (slug ~ '^[a-z0-9][a-z0-9-]{1,48}$'),
  name text not null,
  description text not null default '',
  summary text not null default '',
  layout jsonb not null default '{}'::jsonb,
  typography jsonb not null default '{}'::jsonb,
  colors jsonb not null default '{}'::jsonb,
  radius text not null default '6px',
  preview_image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (business_type_id, slug),
  unique (id, business_type_id)
);

create table public.features (
  key text primary key check (key ~ '^[a-z][a-z0-9_]{1,48}$'),
  label text not null,
  description text not null default '',
  category text not null default 'general',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.tier_features (
  plan_tier text not null references public.plan_tiers(key) on delete cascade,
  feature_key text not null references public.features(key) on delete cascade,
  enabled boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (plan_tier, feature_key)
);

-- ----------------------------------------------------------------------------
-- 2. Tenants (Root of Multi-Tenancy) & Users/Profiles
-- ----------------------------------------------------------------------------

create table public.tenants (
  id uuid primary key default gen_random_uuid(),
  subdomain text not null unique,
  custom_domain text unique,
  custom_domain_status text not null default 'none'
    check (custom_domain_status in ('none', 'pending', 'active', 'failed')),
  business_name text not null,
  owner_name text not null,
  owner_email text not null check (owner_email = lower(owner_email)),
  owner_phone text not null,
  business_type_id uuid not null references public.business_types(id) on delete restrict,
  theme_id uuid not null,
  plan_tier text not null references public.plan_tiers(key) on delete restrict,
  status text not null default 'trial' check (status in ('trial', 'active', 'inactive')),
  is_demo boolean not null default false,
  trial_ends_on date,
  subscription_ends_on date not null,
  flagged_content boolean not null default false,
  internal_notes text not null default '',
  storage_used_bytes bigint not null default 0 check (storage_used_bytes >= 0),
  storage_limit_mb integer not null default 250 check (storage_limit_mb > 0),
  -- Site-level settings mirrored in Tenant Admin
  announcement_text text not null default '',
  announcement_enabled boolean not null default false,
  slideshow_interval_sec integer not null default 5 check (slideshow_interval_sec between 2 and 30),
  logo_text text not null default '',
  primary_logo_url text,
  header_logo_url text,
  favicon_url text,
  google_place_id text,
  google_connected boolean not null default false,
  seo jsonb not null default '{}'::jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Enforce that selected theme belongs to the tenant's business type
  constraint tenants_theme_matches_business_type
    foreign key (theme_id, business_type_id)
    references public.themes(id, business_type_id)
    on delete restrict,
  -- Enforce lowercase slug rules + reserved platform names (Doc Sec. 5)
  constraint tenants_subdomain_format
    check (
      subdomain = lower(subdomain)
      and subdomain ~ '^[a-z0-9]([a-z0-9-]{0,48}[a-z0-9])?$'
      and subdomain not in ('www', 'admin', 'super', 'api', 'app', 'demo')
      and (is_demo = true or subdomain not like 'demo-%')
    ),
  constraint tenants_custom_domain_lower
    check (custom_domain is null or custom_domain = lower(custom_domain))
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique check (email = lower(email)),
  role text not null check (role in ('superuser', 'support', 'tenant_admin')),
  tenant_id uuid references public.tenants(id) on delete cascade,
  must_change_password boolean not null default false,
  active boolean not null default true,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_role_tenant_scope
    check (
      (role = 'tenant_admin' and tenant_id is not null)
      or (role in ('superuser', 'support') and tenant_id is null)
    )
);

create table public.tenant_feature_overrides (
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  feature_key text not null references public.features(key) on delete cascade,
  enabled boolean not null,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (tenant_id, feature_key)
);

-- Pluggable per-tenant niche modules (e.g. jewellery live rates, BMI tool, pincode checker)
create table public.tenant_modules (
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  module_key text not null check (module_key ~ '^[a-z][a-z0-9_]{1,48}$'),
  enabled boolean not null default true,
  config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (tenant_id, module_key)
);

-- ----------------------------------------------------------------------------
-- 3. Superadmin Operations: Billing, Demo Leads & Audit Log
-- ----------------------------------------------------------------------------

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  amount_inr numeric(12,2) not null check (amount_inr > 0),
  payment_mode text not null check (payment_mode in ('UPI', 'Bank transfer', 'Cash', 'Card', 'Other')),
  period_label text not null,
  extended_until date,
  paid_at date not null default current_date,
  recorded_by uuid references public.profiles(id) on delete set null,
  recorded_by_name text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- Leads submitted from public marketing page BookDemoForm
create table public.demo_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  business_name text not null default '',
  business_type_key text not null default 'bakery',
  selected_theme_key text,
  selected_plan_tier text,
  status text not null default 'new' check (status in ('new', 'contacted', 'converted', 'closed')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_name text not null,
  actor_role text not null,
  tenant_id uuid references public.tenants(id) on delete set null,
  tenant_label text not null,
  action text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. Tenant Website Content Tables (ALL strictly scoped by tenant_id)
-- ----------------------------------------------------------------------------

create table public.tenant_sections (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  section_key text not null check (section_key ~ '^[a-z][a-z0-9_]{1,48}$'),
  title text not null,
  description text not null default '',
  position integer not null default 0,
  enabled boolean not null default true,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, section_key)
);

create table public.slides (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  device text not null default 'desktop' check (device in ('desktop', 'mobile')),
  eyebrow text not null default '',
  title text not null,
  subtitle text not null default '',
  cta_label text not null default 'Explore',
  gradient text not null default '',
  image_url text,
  position integer not null default 0,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.catalogue_categories (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  slug text not null,
  position integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, slug),
  unique (tenant_id, id)
);

create table public.catalogue_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  category_id uuid,
  category_name text not null default 'General',
  name text not null,
  price_display text not null,
  price_numeric numeric(12,2) check (price_numeric is null or price_numeric >= 0),
  description text not null default '',
  badge text,
  image_url text,
  tags text[] not null default '{}'::text[],
  -- Flexible niche attributes (weight, dietaryTag, cycle, duration, purity, etc.)
  attributes jsonb not null default '{}'::jsonb,
  available boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint catalogue_items_same_tenant_category
    foreign key (tenant_id, category_id)
    references public.catalogue_categories(tenant_id, id)
    on delete set null
);

create table public.highlights (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  title text not null,
  body text not null,
  price_tag text,
  image_url text,
  active_from date not null default current_date,
  active_to date not null default (current_date + 7),
  enabled boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint highlights_valid_window check (active_to >= active_from)
);

create table public.schedule_entries (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  day_or_label text not null,
  time_range text not null,
  detail text not null default '',
  attributes jsonb not null default '{}'::jsonb,
  position integer not null default 0,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  role text not null default '',
  bio text not null default '',
  photo_url text,
  visible boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  kind text not null default 'photo' check (kind in ('photo', 'video')),
  category text not null default 'Featured',
  title text not null default '',
  media_url text,
  thumbnail_url text,
  tint text not null default '',
  position integer not null default 0,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.about_blocks (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  block_type text not null check (block_type in ('heading', 'text', 'image', 'video')),
  content text not null default '',
  media_url text,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  question text not null,
  answer text not null,
  position integer not null default 0,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.branches (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  name text not null,
  address text not null,
  primary_phone text not null default '',
  secondary_phone text not null default '',
  email text not null default '',
  whatsapp_number text not null default '',
  hours text not null default '',
  order_cutoff_note text not null default '',
  map_url text,
  social_links jsonb not null default '{}'::jsonb,
  is_primary boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  source text not null default 'google',
  author text not null,
  rating integer not null check (rating between 1 and 5),
  comment text not null default '',
  profile_image_url text,
  reviewed_at_label text not null default '',
  reviewed_at timestamptz,
  visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.requests (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  request_type text not null default 'enquiry',
  customer_name text not null,
  phone text not null,
  email text not null default '',
  summary text not null default '',
  -- Flexible niche-specific form data (occasion, weight, flavour, slot, stylist, etc.)
  payload jsonb not null default '{}'::jsonb,
  -- Phase 2 slot-based booking hook (unused in Phase 1 enquiry-only mode)
  scheduled_for timestamptz,
  status text not null default 'new' check (status in ('new', 'replied', 'done', 'archived')),
  internal_note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. Indexes (Every FK & tenant_id + common query paths)
-- ----------------------------------------------------------------------------

create index idx_themes_business_type_id on public.themes(business_type_id);
create index idx_tier_features_feature_key on public.tier_features(feature_key);

create index idx_tenants_business_type_id on public.tenants(business_type_id);
create index idx_tenants_theme_id on public.tenants(theme_id);
create index idx_tenants_plan_tier on public.tenants(plan_tier);
create index idx_tenants_status_expiry on public.tenants(status, subscription_ends_on);

create index idx_profiles_tenant_id on public.profiles(tenant_id);
create index idx_profiles_role on public.profiles(role);

create index idx_tenant_feature_overrides_feature_key on public.tenant_feature_overrides(feature_key);
create index idx_tenant_feature_overrides_updated_by on public.tenant_feature_overrides(updated_by);

create index idx_payments_tenant_id on public.payments(tenant_id, paid_at desc);
create index idx_payments_recorded_by on public.payments(recorded_by);

create index idx_demo_leads_status_created on public.demo_leads(status, created_at desc);

create index idx_audit_log_tenant_id on public.audit_log(tenant_id, created_at desc);
create index idx_audit_log_actor_id on public.audit_log(actor_id);
create index idx_audit_log_created_at on public.audit_log(created_at desc);

create index idx_tenant_sections_tenant_pos on public.tenant_sections(tenant_id, position);
create index idx_slides_tenant_device_pos on public.slides(tenant_id, device, position);
create index idx_catalogue_categories_tenant_pos on public.catalogue_categories(tenant_id, position);
create index idx_catalogue_items_tenant_pos on public.catalogue_items(tenant_id, position);
create index idx_catalogue_items_category_fk on public.catalogue_items(tenant_id, category_id);
create index idx_catalogue_items_attributes_gin on public.catalogue_items using gin(attributes);
create index idx_highlights_tenant_active on public.highlights(tenant_id, enabled, active_from, active_to);
create index idx_schedule_entries_tenant_pos on public.schedule_entries(tenant_id, position);
create index idx_team_members_tenant_pos on public.team_members(tenant_id, position);
create index idx_gallery_items_tenant_kind_pos on public.gallery_items(tenant_id, kind, position);
create index idx_about_blocks_tenant_pos on public.about_blocks(tenant_id, position);
create index idx_faqs_tenant_pos on public.faqs(tenant_id, position);
create index idx_branches_tenant_pos on public.branches(tenant_id, position);
create index idx_reviews_tenant_visible on public.reviews(tenant_id, visible);
create index idx_requests_tenant_status_created on public.requests(tenant_id, status, created_at desc);
create index idx_requests_payload_gin on public.requests using gin(payload);

-- ----------------------------------------------------------------------------
-- 6. Automatic updated_at Triggers
-- ----------------------------------------------------------------------------

do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'business_types', 'plan_tiers', 'themes', 'tier_features',
    'tenants', 'profiles', 'tenant_feature_overrides', 'tenant_modules',
    'demo_leads', 'tenant_sections', 'slides', 'catalogue_categories',
    'catalogue_items', 'highlights', 'schedule_entries', 'team_members',
    'gallery_items', 'about_blocks', 'faqs', 'branches', 'reviews', 'requests'
  ]
  loop
    execute format(
      'create trigger trg_%I_updated_at before update on public.%I for each row execute function private.set_updated_at();',
      tbl, tbl
    );
  end loop;
end;
$$;

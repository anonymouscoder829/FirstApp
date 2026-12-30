-- ============================================================================
-- Migration 010: Plugin-Based Shared Section Engine
--
-- Layer separation:
--   Layer A: section_definitions + business_type_sections (Superadmin BT control)
--   Layer B: features + tier_features + tenant_feature_overrides (Plan gating)
--   Layer C: tenant_sections (Tenant owner on/off & order)
-- ============================================================================

create table if not exists public.section_definitions (
  key text primary key check (key ~ '^[a-z][a-z0-9_]{1,48}$'),
  name text not null,
  description text not null default '',
  scope text not null default 'core' check (scope in ('core', 'niche')),
  required_feature_key text references public.features(key) on delete set null,
  is_required boolean not null default false,
  is_reorderable boolean not null default true,
  position_lock text check (position_lock is null or position_lock in ('top', 'bottom')),
  default_position integer not null default 50,
  config_schema jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.business_type_sections (
  business_type_id uuid not null references public.business_types(id) on delete cascade,
  section_key text not null references public.section_definitions(key) on delete cascade,
  enabled boolean not null default true,
  default_enabled boolean not null default true,
  default_position integer not null default 0,
  label_override text,
  description_override text,
  default_settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (business_type_id, section_key)
);

create index if not exists idx_section_definitions_req_feature
  on public.section_definitions(required_feature_key);
create index if not exists idx_business_type_sections_section_key
  on public.business_type_sections(section_key);
create index if not exists idx_business_type_sections_bt_pos
  on public.business_type_sections(business_type_id, default_position);

-- updated_at triggers
drop trigger if exists trg_section_definitions_updated_at on public.section_definitions;
create trigger trg_section_definitions_updated_at
  before update on public.section_definitions
  for each row execute function private.set_updated_at();

drop trigger if exists trg_business_type_sections_updated_at on public.business_type_sections;
create trigger trg_business_type_sections_updated_at
  before update on public.business_type_sections
  for each row execute function private.set_updated_at();

-- RLS + least-privilege grants
alter table public.section_definitions enable row level security;
alter table public.business_type_sections enable row level security;

create policy "section_defs_public_read" on public.section_definitions
  for select to anon, authenticated using (is_active = true or private.is_admin());
create policy "section_defs_superuser_insert" on public.section_definitions
  for insert to authenticated with check (private.is_superuser());
create policy "section_defs_superuser_update" on public.section_definitions
  for update to authenticated using (private.is_superuser()) with check (private.is_superuser());
create policy "section_defs_superuser_delete" on public.section_definitions
  for delete to authenticated using (private.is_superuser());

create policy "bt_sections_public_read" on public.business_type_sections
  for select to anon, authenticated using (enabled = true or private.is_admin());
create policy "bt_sections_superuser_insert" on public.business_type_sections
  for insert to authenticated with check (private.is_superuser());
create policy "bt_sections_superuser_update" on public.business_type_sections
  for update to authenticated using (private.is_superuser()) with check (private.is_superuser());
create policy "bt_sections_superuser_delete" on public.business_type_sections
  for delete to authenticated using (private.is_superuser());

grant select on public.section_definitions, public.business_type_sections to anon;
grant select, insert, update, delete on public.section_definitions, public.business_type_sections to authenticated;
grant all privileges on public.section_definitions, public.business_type_sections to service_role;

-- Seed all 14 core shared section plugins
insert into public.section_definitions (
  key, name, description, scope, required_feature_key, is_required, is_reorderable, position_lock, default_position
)
values
  ('announcement', 'Announcement Bar', 'Top strip for festivals, offers, or holiday closures.', 'core', null, false, false, 'top', 0),
  ('header', 'Header Navigation', 'Logo, navigation links, phone, and primary action button.', 'core', null, true, false, 'top', 1),
  ('hero', 'Hero Showcase', 'Slideshow, split, or full-width hero banner with main CTA.', 'core', null, false, true, null, 10),
  ('quick_info', 'Quick Info Strip', 'Compact hours, location, tap-to-call, and niche highlight.', 'core', null, false, true, null, 20),
  ('highlights', 'Highlights Board', 'Owner-updated daily specials, offers, or featured notices.', 'core', null, false, true, null, 30),
  ('catalogue', 'Catalogue', 'Menu, plans, or service listings with niche attributes.', 'core', null, false, true, null, 40),
  ('schedule', 'Schedule & Hours', 'Opening hours, order cut-off, or class timetable.', 'core', null, false, true, null, 50),
  ('gallery', 'Gallery & Videos', 'Tabbed photo gallery and safe YouTube embeds.', 'core', null, false, true, null, 60),
  ('team', 'Team', 'Bakers, trainers, or stylists showcase.', 'core', null, false, true, null, 70),
  ('about', 'About Us', 'Flexible story blocks with headings, text, images, and videos.', 'core', null, false, true, null, 80),
  ('reviews', 'Google Reviews', 'Customer ratings and feedback (plan-gated).', 'core', 'google_reviews', false, true, null, 90),
  ('faq', 'FAQ', 'Expandable frequently asked questions.', 'core', null, false, true, null, 100),
  ('contact', 'Contact & Request Form', 'Addresses, branches, phones, socials, and enquiry form.', 'core', null, false, true, null, 110),
  ('footer', 'Footer', 'Brand mark, address, socials, links, and conditional attribution.', 'core', null, true, false, 'bottom', 999)
on conflict (key) do update set
  name = excluded.name,
  description = excluded.description,
  required_feature_key = excluded.required_feature_key,
  is_required = excluded.is_required,
  is_reorderable = excluded.is_reorderable,
  position_lock = excluded.position_lock;

-- Seed default Business Type section matrix (bakery, gym, salon)
insert into public.business_type_sections (
  business_type_id, section_key, enabled, default_enabled, default_position, label_override, description_override
)
select
  bt.id,
  m.section_key,
  m.enabled,
  m.default_enabled,
  m.default_position,
  m.label_override,
  m.description_override
from (
  values
    -- BAKERY
    ('bakery', 'announcement', true, true, 0, 'Announcement', 'Festival pre-orders and holiday notices.'),
    ('bakery', 'header', true, true, 1, 'Header', 'Bakery logo, menu links, phone, and Order Cake CTA.'),
    ('bakery', 'hero', true, true, 10, 'Hero Showcase', 'Fresh bakes slideshow and custom cake call to action.'),
    ('bakery', 'quick_info', true, true, 20, 'Quick Info', 'Open hours, location, phone, and same-day cut-off.'),
    ('bakery', 'highlights', true, true, 30, 'Today''s Specials', 'Fresh out of the oven today — share straight to WhatsApp.'),
    ('bakery', 'catalogue', true, true, 40, 'Our Menu', 'Daily loaves, pastries, and celebration cakes with veg/eggless tags.'),
    ('bakery', 'schedule', true, true, 50, 'Opening Hours & Order Cut-off', 'When to drop in and when to place same-day cake orders.'),
    ('bakery', 'gallery', true, true, 60, 'Gallery & Videos', 'Custom cakes, kitchen moments, and behind-the-scenes clips.'),
    ('bakery', 'team', true, false, 70, 'Our Bakers', 'Optional showcase of the baking team.'),
    ('bakery', 'about', true, true, 80, 'Our Story', 'Ingredients, heritage, and small-batch baking philosophy.'),
    ('bakery', 'reviews', true, true, 90, 'Customer Reviews', 'Verified feedback from local regulars.'),
    ('bakery', 'faq', true, true, 100, 'FAQs', 'Common questions on eggless options, weights, and pickup.'),
    ('bakery', 'contact', true, true, 110, 'Custom Cake Order & Contact', 'Send cake details, reach us on WhatsApp, or visit our shop.'),
    ('bakery', 'footer', true, true, 999, 'Footer', 'Brand mark, address, hours, and social links.'),

    -- GYM
    ('gym', 'announcement', true, true, 0, 'Announcement', 'New batch openings and seasonal membership offers.'),
    ('gym', 'header', true, true, 1, 'Header', 'Gym logo, navigation, phone, and Book Free Trial CTA.'),
    ('gym', 'hero', true, true, 10, 'Hero Showcase', 'Training atmosphere and free-trial call to action.'),
    ('gym', 'quick_info', true, true, 20, 'Quick Info', 'Gym hours, location, phone, and trial availability.'),
    ('gym', 'highlights', true, true, 30, 'Weekly Offers', 'Current membership deals and special camp announcements.'),
    ('gym', 'catalogue', true, true, 40, 'Plans & Pricing', 'Flexible membership plans and personal training packs.'),
    ('gym', 'schedule', true, true, 50, 'Class & Batch Timetable', 'Daily strength, HIIT, yoga, and coached group slots.'),
    ('gym', 'gallery', true, true, 60, 'Facility Gallery & Videos', 'Training floor, equipment, and transformation highlights.'),
    ('gym', 'team', true, true, 70, 'Coaches & Trainers', 'Certified trainers guiding your goals.'),
    ('gym', 'about', true, true, 80, 'About Our Gym', 'Coaching approach, equipment standards, and community.'),
    ('gym', 'reviews', true, true, 90, 'Member Reviews', 'Stories from active members.'),
    ('gym', 'faq', true, true, 100, 'FAQs', 'Answers about trials, freezing plans, and timing.'),
    ('gym', 'contact', true, true, 110, 'Book Free Trial & Contact', 'Reserve your free session or speak with our front desk.'),
    ('gym', 'footer', true, true, 999, 'Footer', 'Brand mark, address, hours, and social links.'),

    -- SALON
    ('salon', 'announcement', true, true, 0, 'Announcement', 'Festive combos, bridal bookings, and seasonal offers.'),
    ('salon', 'header', true, true, 1, 'Header', 'Salon logo, navigation, phone, and Book Appointment CTA.'),
    ('salon', 'hero', true, true, 10, 'Hero Showcase', 'Signature styling visuals and appointment call to action.'),
    ('salon', 'quick_info', true, true, 20, 'Quick Info', 'Working hours, location, phone, and walk-in status.'),
    ('salon', 'highlights', true, true, 30, 'Offers & Packages', 'Seasonal treatments, grooming combos, and bridal packages.'),
    ('salon', 'catalogue', true, true, 40, 'Service Menu', 'Hair, skin, and grooming services with duration and pricing.'),
    ('salon', 'schedule', true, true, 50, 'Working Hours', 'Weekly studio hours and appointment notes.'),
    ('salon', 'gallery', true, true, 60, 'Lookbook & Videos', 'Hair transformations, bridal looks, and studio tours.'),
    ('salon', 'team', true, true, 70, 'Our Stylists', 'Senior stylists, skin specialists, and makeup artists.'),
    ('salon', 'about', true, true, 80, 'About Our Studio', 'Brands we trust, hygiene standards, and craft.'),
    ('salon', 'reviews', true, true, 90, 'Client Reviews', 'Feedback from happy clients.'),
    ('salon', 'faq', true, true, 100, 'FAQs', 'Questions on bridal trials, products, and rescheduling.'),
    ('salon', 'contact', true, true, 110, 'Appointment Request & Contact', 'Request your preferred service, stylist, and date.'),
    ('salon', 'footer', true, true, 999, 'Footer', 'Brand mark, address, hours, and social links.')
) as m(bt_key, section_key, enabled, default_enabled, default_position, label_override, description_override)
join public.business_types bt on bt.key = m.bt_key
on conflict (business_type_id, section_key) do nothing;

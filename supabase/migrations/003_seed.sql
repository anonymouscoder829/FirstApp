-- ============================================================================
-- Migration 003: Seed Reference Data
--   - 3 Business Types (bakery, gym, salon)
--   - 3 Plan Tiers (normal, pro, super)
--   - 7 Core Feature Flags + Tier Matrix
--   - All 9 real Themes matching src/templates/*
--   - Superuser profile linked to pk20050605@gmail.com (if already in auth.users)
--   - 3 read-only demo tenants (demo-bakery, demo-gym, demo-salon)
-- ============================================================================

insert into public.business_types (key, name, description, primary_cta, labels, default_section_order, sort_order)
values
  (
    'bakery',
    'Bakery',
    'Daily bakes, custom cake enquiries and WhatsApp orders.',
    'Order Cake',
    '{"catalogue":"Menu","highlights":"Today''s specials","requestForm":"Custom cake order","schedule":"Opening hours & order cut-off","team":"Bakers (optional)"}'::jsonb,
    '["announcement","hero","highlights","catalogue","schedule","gallery","team","about","reviews","faq","contact"]'::jsonb,
    1
  ),
  (
    'gym',
    'Gym',
    'Plans, class timetable, trainers and free trial bookings.',
    'Book Free Trial',
    '{"catalogue":"Plans and pricing","highlights":"Weekly offers","requestForm":"Free trial booking","schedule":"Class & batch timetable","team":"Trainers"}'::jsonb,
    '["announcement","hero","highlights","catalogue","schedule","gallery","team","about","reviews","faq","contact"]'::jsonb,
    2
  ),
  (
    'salon',
    'Salon',
    'Service menu, offers, stylists and appointment requests.',
    'Book Appointment',
    '{"catalogue":"Services with duration","highlights":"Offers and packages","requestForm":"Appointment request","schedule":"Working hours","team":"Stylists"}'::jsonb,
    '["announcement","hero","highlights","catalogue","schedule","gallery","team","about","reviews","faq","contact"]'::jsonb,
    3
  )
on conflict (key) do nothing;

insert into public.plan_tiers (key, name, tagline, rank, default_storage_limit_mb, badge, is_featured)
values
  ('normal', 'Normal', 'Everything you need to get your local business online cleanly.', 1, 250, null, false),
  ('pro', 'Pro', 'Built for growing shops that update offers and attract local leads.', 2, 500, 'Most popular', true),
  ('super', 'Super', 'Complete white-label presence under your own custom domain.', 3, 1000, null, false)
on conflict (key) do nothing;

insert into public.features (key, label, description, category)
values
  ('whatsapp_button', 'WhatsApp chat button', 'One-tap floating chat and sticky mobile action bar.', 'core'),
  ('enquiry_inbox', 'Enquiry inbox', 'Collect and manage incoming customer requests.', 'core'),
  ('google_reviews', 'Google reviews', 'Display synced customer reviews from Google Business Profile.', 'growth'),
  ('whatsapp_share', 'WhatsApp specials share', 'Generate ready status/broadcast banners for daily offers.', 'growth'),
  ('extra_branches', 'Extra branches', 'Add multiple showroom or outlet locations.', 'growth'),
  ('custom_domain', 'Custom domain', 'Connect an owned domain instead of *.elite.com.', 'whitelabel'),
  ('remove_branding', 'Hide "Powered by Elite"', 'White-label footer without platform attribution link.', 'whitelabel')
on conflict (key) do nothing;

insert into public.tier_features (plan_tier, feature_key, enabled)
values
  ('normal', 'whatsapp_button', true),
  ('normal', 'enquiry_inbox', true),
  ('normal', 'google_reviews', false),
  ('normal', 'whatsapp_share', false),
  ('normal', 'extra_branches', false),
  ('normal', 'custom_domain', false),
  ('normal', 'remove_branding', false),
  ('pro', 'whatsapp_button', true),
  ('pro', 'enquiry_inbox', true),
  ('pro', 'google_reviews', true),
  ('pro', 'whatsapp_share', true),
  ('pro', 'extra_branches', true),
  ('pro', 'custom_domain', false),
  ('pro', 'remove_branding', false),
  ('super', 'whatsapp_button', true),
  ('super', 'enquiry_inbox', true),
  ('super', 'google_reviews', true),
  ('super', 'whatsapp_share', true),
  ('super', 'extra_branches', true),
  ('super', 'custom_domain', true),
  ('super', 'remove_branding', true)
on conflict (plan_tier, feature_key) do nothing;

-- All 9 real themes matching src/templates/*
insert into public.themes (business_type_id, slug, name, description, summary, layout, typography, colors, radius, sort_order)
select bt.id, t.slug, t.name, t.description, t.summary, t.layout::jsonb, t.typography::jsonb, t.colors::jsonb, t.radius, t.sort_order
from (
  values
    ('bakery', 'warm-oven', 'Warm Oven', 'Brown and cream, serif; nav_1, split, grid',
     'Classic cream and espresso palette with warm serif headings built for artisan bakeries.',
     '{"navbar":"nav_1","hero":"split","catalog":"grid"}',
     '{"headingFont":"Georgia, \"Times New Roman\", Cambria, serif","bodyFont":"Georgia, \"Times New Roman\", serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.015em"}',
     '{"bg":"#fbf5ec","surface":"#fffaf2","surfaceAlt":"#f1e4d0","text":"#3b2314","muted":"#755742","accent":"#7c3f1d","accentText":"#fffaf2","border":"#e3d1b8","heroBg":"#4a2c1d","heroText":"#fbf5ec","heroBorder":"rgba(255, 255, 255, 0.2)"}',
     '6px', 1),
    ('bakery', 'sweet-studio', 'Sweet Studio', 'Pastel pink, rounded; nav_2, slider, tabs',
     'Soft pastel aesthetic with rounded cards and an interactive hero slider for patisseries.',
     '{"navbar":"nav_2","hero":"slider","catalog":"tabs"}',
     '{"headingFont":"\"Segoe UI\", system-ui, -apple-system, sans-serif","bodyFont":"\"Segoe UI\", system-ui, -apple-system, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.02em"}',
     '{"bg":"#fff3f7","surface":"#ffffff","surfaceAlt":"#fde0ea","text":"#4e2234","muted":"#8a5a6e","accent":"#df588a","accentText":"#ffffff","border":"#f6cddc","heroBg":"#f9c5d8","heroText":"#4e2234","heroBorder":"rgba(0, 0, 0, 0.14)"}',
     '22px', 2),
    ('bakery', 'daily-bread', 'Daily Bread', 'Off-white, minimal; nav_3, full, list',
     'Airy, minimalist layout that keeps your daily loaves and pricing effortless to scan.',
     '{"navbar":"nav_3","hero":"full","catalog":"list"}',
     '{"headingFont":"\"Inter\", \"Segoe UI\", system-ui, sans-serif","bodyFont":"\"Inter\", \"Segoe UI\", system-ui, sans-serif","headingTransform":"none","headingWeight":500,"letterSpacing":"-0.02em"}',
     '{"bg":"#f7f6f2","surface":"#ffffff","surfaceAlt":"#eeece5","text":"#1d1c19","muted":"#6b665c","accent":"#6e5f4b","accentText":"#f7f6f2","border":"#ddd9ce","heroBg":"#24211d","heroText":"#f7f6f2","heroBorder":"rgba(255, 255, 255, 0.2)"}',
     '2px', 3),
    ('gym', 'iron', 'Iron', 'Black and red, bold; nav_3, full, grid',
     'High-contrast black and crimson styling with bold uppercase typography for strength gyms.',
     '{"navbar":"nav_3","hero":"full","catalog":"grid"}',
     '{"headingFont":"\"Inter\", \"Segoe UI\", Arial, sans-serif","bodyFont":"\"Inter\", \"Segoe UI\", system-ui, sans-serif","headingTransform":"uppercase","headingWeight":800,"letterSpacing":"0.02em"}',
     '{"bg":"#0b0b0c","surface":"#151517","surfaceAlt":"#1e1e22","text":"#f4f4f5","muted":"#9ca3af","accent":"#e11d2a","accentText":"#ffffff","border":"#2a2a30","heroBg":"#180a0c","heroText":"#ffffff","heroBorder":"rgba(255, 255, 255, 0.2)"}',
     '4px', 1),
    ('gym', 'pulse', 'Pulse', 'Dark with neon green; nav_1, slider, tabs',
     'Dark modern theme energized with neon accents, hero slides, and tabbed programs.',
     '{"navbar":"nav_1","hero":"slider","catalog":"tabs"}',
     '{"headingFont":"\"Inter\", \"Segoe UI\", system-ui, sans-serif","bodyFont":"\"Inter\", \"Segoe UI\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.025em"}',
     '{"bg":"#0e1217","surface":"#161c24","surfaceAlt":"#1f2733","text":"#f2f5f7","muted":"#9aa5b4","accent":"#c4f82a","accentText":"#0e1217","border":"#283240","heroBg":"#121a14","heroText":"#f2f5f7","heroBorder":"rgba(255, 255, 255, 0.2)"}',
     '12px', 2),
    ('gym', 'balance', 'Balance', 'Light and calm; nav_2, split, list',
     'Calm sage and white studio look tailored for yoga, pilates, and wellness spaces.',
     '{"navbar":"nav_2","hero":"split","catalog":"list"}',
     '{"headingFont":"\"Segoe UI\", system-ui, -apple-system, sans-serif","bodyFont":"\"Segoe UI\", system-ui, -apple-system, sans-serif","headingTransform":"none","headingWeight":600,"letterSpacing":"-0.015em"}',
     '{"bg":"#f2f6f3","surface":"#ffffff","surfaceAlt":"#e4ede7","text":"#1d2d27","muted":"#587066","accent":"#2d5f4e","accentText":"#ffffff","border":"#d5e2da","heroBg":"#dce8e0","heroText":"#1d2d27","heroBorder":"rgba(0, 0, 0, 0.14)"}',
     '14px', 3),
    ('salon', 'luxe', 'Luxe', 'Black and gold, elegant; nav_2, full, list',
     'Refined black and gold editorial aesthetic with elegant serif typography for premium salons.',
     '{"navbar":"nav_2","hero":"full","catalog":"list"}',
     '{"headingFont":"Georgia, \"Times New Roman\", Cambria, serif","bodyFont":"\"Inter\", \"Segoe UI\", system-ui, sans-serif","headingTransform":"none","headingWeight":600,"letterSpacing":"0.02em"}',
     '{"bg":"#0c0a09","surface":"#151210","surfaceAlt":"#1f1b17","text":"#f7f3ea","muted":"#b3a691","accent":"#d4af57","accentText":"#0c0a09","border":"#30281e","heroBg":"#17120c","heroText":"#f7f3ea","heroBorder":"rgba(255, 255, 255, 0.2)"}',
     '2px', 1),
    ('salon', 'bloom', 'Bloom', 'Blush and white, soft; nav_1, split, tabs',
     'Gentle blush and white palette designed for beauty studios, skin clinics, and bridal artists.',
     '{"navbar":"nav_1","hero":"split","catalog":"tabs"}',
     '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Segoe UI\", system-ui, -apple-system, sans-serif","headingTransform":"none","headingWeight":600,"letterSpacing":"-0.01em"}',
     '{"bg":"#fdf4f6","surface":"#ffffff","surfaceAlt":"#f8e2e8","text":"#351b26","muted":"#7e5566","accent":"#9a3b61","accentText":"#ffffff","border":"#f0d4dc","heroBg":"#f5dce4","heroText":"#351b26","heroBorder":"rgba(0, 0, 0, 0.14)"}',
     '16px', 2),
    ('salon', 'sharp', 'Sharp', 'Charcoal and white; nav_3, slider, grid',
     'Clean charcoal and white contemporary layout suited for modern unisex salons and barbers.',
     '{"navbar":"nav_3","hero":"slider","catalog":"grid"}',
     '{"headingFont":"\"Inter\", \"Segoe UI\", system-ui, sans-serif","bodyFont":"\"Inter\", \"Segoe UI\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.025em"}',
     '{"bg":"#ffffff","surface":"#f4f5f7","surfaceAlt":"#e6e8ec","text":"#1d2128","muted":"#5f6673","accent":"#232830","accentText":"#ffffff","border":"#dcdfe5","heroBg":"#1f232a","heroText":"#ffffff","heroBorder":"rgba(255, 255, 255, 0.2)"}',
     '4px', 3)
) as t(bt_key, slug, name, description, summary, layout, typography, colors, radius, sort_order)
join public.business_types bt on bt.key = t.bt_key
on conflict (business_type_id, slug) do nothing;

-- 3 read-only demo tenants flagged is_demo = true (Doc Sec. 8)
insert into public.tenants (
  subdomain, business_name, owner_name, owner_email, owner_phone,
  business_type_id, theme_id, plan_tier, status, is_demo,
  subscription_ends_on, storage_limit_mb, logo_text, internal_notes
)
select
  d.subdomain, d.business_name, 'System Demo', 'demo@elite.local', '+91 00000 00000',
  bt.id, th.id, 'super', 'active', true,
  (current_date + 3650), 1000, d.business_name, 'Seeded read-only demo tenant.'
from (
  values
    ('demo-bakery', 'HK Bakery (Demo)', 'bakery', 'warm-oven'),
    ('demo-gym', 'IronFit Gym (Demo)', 'gym', 'pulse'),
    ('demo-salon', 'Lumi Salon (Demo)', 'salon', 'bloom')
) as d(subdomain, business_name, bt_key, theme_slug)
join public.business_types bt on bt.key = d.bt_key
join public.themes th on th.business_type_id = bt.id and th.slug = d.theme_slug
on conflict (subdomain) do nothing;

-- Link superuser profile for pk20050605@gmail.com if present in auth.users
insert into public.profiles (id, full_name, email, role, tenant_id, must_change_password, active)
select u.id, 'Platform Owner', lower(u.email), 'superuser', null, false, true
from auth.users u
where lower(u.email) = 'pk20050605@gmail.com'
on conflict (id) do update
set role = 'superuser', tenant_id = null, active = true;

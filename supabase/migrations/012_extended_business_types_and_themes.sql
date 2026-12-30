-- ============================================================================
-- Migration 012: Extended Business Types & Theme Library (7 BTs x 4 Themes = 28)
--   - Adds 3 new themes to existing types: artisan-crust, volt, serenity
--   - Adds 4 new business_types: boutique, cafe, market (fruits/veg), grocery
--   - Adds 16 new themes (4 per new business type)
--   - Seeds Layer A business_type_sections for all 4 new business types
--   - Seeds 4 read-only demo tenants: demo-boutique, demo-cafe, demo-market, demo-grocery
-- Fully idempotent (safe to re-run).
-- ============================================================================

-- 1. Insert 4 new Business Types
insert into public.business_types (key, name, description, primary_cta, labels, default_section_order, catalogue_field_schema, sort_order, is_active)
values
  (
    'boutique',
    'Boutique',
    'Collections, new arrivals & custom tailoring requests',
    'Enquire Now',
    '{"catalogue":"Collections","highlights":"New Arrivals","requests":"Style Enquiries","schedule":"Store Hours","team":"Designers"}'::jsonb,
    '["announcement","header","hero","quick_info","highlights","catalogue","schedule","gallery","team","about","reviews","faq","contact","footer"]'::jsonb,
    '{"extraFieldKey":"size","extraFieldLabel":"Size / fabric","tagFieldKey":"availabilityTag","tagOptions":["In stock","New arrival","Made to order"]}'::jsonb,
    4,
    true
  ),
  (
    'cafe',
    'Café',
    'Menus, daily brews, brunch specials & table requests',
    'Reserve / Order',
    '{"catalogue":"Menu","highlights":"Today''s Brew","requests":"Table & Orders","schedule":"Hours","team":"Baristas"}'::jsonb,
    '["announcement","header","hero","quick_info","highlights","catalogue","schedule","gallery","team","about","reviews","faq","contact","footer"]'::jsonb,
    '{"extraFieldKey":"serving","extraFieldLabel":"Size / serving","tagFieldKey":"dietaryTag","tagOptions":["Veg","Vegan","Hot","Iced"]}'::jsonb,
    5,
    true
  ),
  (
    'market',
    'Fresh Market',
    'Daily fruit & vegetable prices + WhatsApp basket orders',
    'Order on WhatsApp',
    '{"catalogue":"Daily Rates","highlights":"Today''s Fresh Picks","requests":"Basket Orders","schedule":"Market Hours","team":"Our Growers"}'::jsonb,
    '["announcement","header","hero","quick_info","highlights","catalogue","schedule","gallery","about","reviews","faq","contact","footer"]'::jsonb,
    '{"extraFieldKey":"unit","extraFieldLabel":"Unit / weight","tagFieldKey":"freshnessTag","tagOptions":["Farm Fresh","Organic","Seasonal"]}'::jsonb,
    6,
    true
  ),
  (
    'grocery',
    'Grocery',
    'Daily essentials, monthly combos & WhatsApp list orders',
    'Order Groceries',
    '{"catalogue":"Products","highlights":"Weekly Deals","requests":"Orders","schedule":"Store Hours","team":"Our Staff"}'::jsonb,
    '["announcement","header","hero","quick_info","highlights","catalogue","schedule","gallery","about","reviews","faq","contact","footer"]'::jsonb,
    '{"extraFieldKey":"packSize","extraFieldLabel":"Pack size / unit","tagFieldKey":"stockTag","tagOptions":["In stock","Combo","Best Value"]}'::jsonb,
    7,
    true
  )
on conflict (key) do update set
  name = excluded.name,
  description = excluded.description,
  primary_cta = excluded.primary_cta,
  labels = excluded.labels,
  catalogue_field_schema = excluded.catalogue_field_schema,
  sort_order = excluded.sort_order,
  is_active = true;

-- 2. Seed new themes (3 for existing BTs + 16 for new BTs)
with theme_seed(bt_key, slug, name, description, summary, layout, typography, colors, radius, sort_order) as (
  values
    -- Existing BT expansion
    ('bakery', 'artisan-crust', 'Artisan Crust', 'Deep cocoa and warm wheat tones; nav_2, full, tabs',
      'Rich espresso and golden wheat styling made for sourdough bakeries and evening dessert bars.',
      '{"navbar":"nav_2","hero":"full","catalog":"tabs"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"system-ui, -apple-system, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.02em"}'::jsonb,
      '{"bg":"#1f1814","surface":"#2a211b","surfaceAlt":"#362a22","text":"#f8f1e7","muted":"#c7b6a4","accent":"#d99b52","accentText":"#1f1814","border":"#46372d","heroBg":"#15100d","heroText":"#f8f1e7","heroBorder":"rgba(255, 255, 255, 0.16)"}'::jsonb,
      '10px', 4),
    ('gym', 'volt', 'Volt Athletic', 'Crisp white and cobalt athletic layout; nav_1, split, grid',
      'Bright, performance-focused cobalt and slate layout designed for CrossFit boxes and functional studios.',
      '{"navbar":"nav_1","hero":"split","catalog":"grid"}'::jsonb,
      '{"headingFont":"\"Inter\", system-ui, -apple-system, sans-serif","bodyFont":"\"Inter\", system-ui, -apple-system, sans-serif","headingTransform":"none","headingWeight":800,"letterSpacing":"-0.03em"}'::jsonb,
      '{"bg":"#f5f7fb","surface":"#ffffff","surfaceAlt":"#e9eff8","text":"#0f172a","muted":"#475569","accent":"#2563eb","accentText":"#ffffff","border":"#dbe4f0","heroBg":"#0f172a","heroText":"#f8fafc","heroBorder":"rgba(255, 255, 255, 0.16)"}'::jsonb,
      '8px', 4),
    ('salon', 'serenity', 'Serenity Spa', 'Eucalyptus teal and alabaster spa palette; nav_3, full, list',
      'Tranquil spa aesthetic with airy spacing and soft eucalyptus tones tailored for skin & wellness studios.',
      '{"navbar":"nav_3","hero":"full","catalog":"list"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":600,"letterSpacing":"-0.015em"}'::jsonb,
      '{"bg":"#f4f8f7","surface":"#ffffff","surfaceAlt":"#e3eeec","text":"#18302c","muted":"#4d6b66","accent":"#2d6a62","accentText":"#ffffff","border":"#cfe0dc","heroBg":"#1b3b36","heroText":"#f4f8f7","heroBorder":"rgba(255, 255, 255, 0.18)"}'::jsonb,
      '12px', 4),

    -- Boutique (4)
    ('boutique', 'atelier', 'Atelier Ivory', 'Minimal cream and charcoal editorial; nav_2, split, grid',
      'Timeless cream and charcoal editorial look designed for contemporary fashion houses and studios.',
      '{"navbar":"nav_2","hero":"split","catalog":"grid"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":600,"letterSpacing":"-0.015em"}'::jsonb,
      '{"bg":"#faf8f5","surface":"#ffffff","surfaceAlt":"#f1ede6","text":"#1e1c1a","muted":"#6b655e","accent":"#2c2825","accentText":"#faf8f5","border":"#e4ddd2","heroBg":"#24201d","heroText":"#faf8f5","heroBorder":"rgba(255, 255, 255, 0.16)"}'::jsonb,
      '4px', 1),
    ('boutique', 'zari', 'Zari Heritage', 'Royal wine and antique gold; nav_1, full, tabs',
      'Regal maroon and gold aesthetic inspired by Indian silk houses and bridal boutiques.',
      '{"navbar":"nav_1","hero":"full","catalog":"tabs"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.01em"}'::jsonb,
      '{"bg":"#fdf8f4","surface":"#ffffff","surfaceAlt":"#f5e9e2","text":"#35161f","muted":"#724b56","accent":"#7b243b","accentText":"#fdf8f4","border":"#e6d2c9","heroBg":"#4a1222","heroText":"#fdf3e7","heroBorder":"rgba(242, 208, 138, 0.28)"}'::jsonb,
      '6px', 2),
    ('boutique', 'drift', 'Linen Drift', 'Soft sage and sand minimalist layout; nav_3, slider, grid',
      'Airy botanical tones built for slow-fashion labels, handloom sarees and resort wear.',
      '{"navbar":"nav_3","hero":"slider","catalog":"grid"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":600,"letterSpacing":"-0.015em"}'::jsonb,
      '{"bg":"#f6f7f2","surface":"#ffffff","surfaceAlt":"#e8ebe0","text":"#252b22","muted":"#5f685a","accent":"#556b4d","accentText":"#ffffff","border":"#d8decb","heroBg":"#313b2d","heroText":"#f6f7f2","heroBorder":"rgba(255, 255, 255, 0.18)"}'::jsonb,
      '10px', 3),
    ('boutique', 'monsoon', 'Monsoon Indigo', 'Handblock indigo and cotton white; nav_1, split, list',
      'Refined indigo-dyed palette crafted for handblock cotton, kurtas and artisan textiles.',
      '{"navbar":"nav_1","hero":"split","catalog":"list"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.015em"}'::jsonb,
      '{"bg":"#f5f7fb","surface":"#ffffff","surfaceAlt":"#e6ecf5","text":"#18243b","muted":"#4f607d","accent":"#28467a","accentText":"#ffffff","border":"#d2dceb","heroBg":"#172b4d","heroText":"#f4f7fc","heroBorder":"rgba(255, 255, 255, 0.18)"}'::jsonb,
      '8px', 4),

    -- Café (4)
    ('cafe', 'roast', 'Dark Roast', 'Espresso dark with warm amber; nav_1, full, tabs',
      'Moody coffee-bar dark aesthetic with roasted amber accents ideal for specialty roasteries.',
      '{"navbar":"nav_1","hero":"full","catalog":"tabs"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.02em"}'::jsonb,
      '{"bg":"#171310","surface":"#221c18","surfaceAlt":"#2e2620","text":"#f6efe7","muted":"#bcaea0","accent":"#d9822b","accentText":"#171310","border":"#3b312a","heroBg":"#0f0c0a","heroText":"#f6efe7","heroBorder":"rgba(255, 255, 255, 0.14)"}'::jsonb,
      '8px', 1),
    ('cafe', 'terrace', 'Terrace Clay', 'Warm terracotta and oat cream; nav_2, split, grid',
      'Sun-drenched terracotta and oat tones crafted for neighbourhood cafés and brunch spots.',
      '{"navbar":"nav_2","hero":"split","catalog":"grid"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.015em"}'::jsonb,
      '{"bg":"#fbf6f0","surface":"#ffffff","surfaceAlt":"#f3e8dc","text":"#33221a","muted":"#765c4e","accent":"#b55233","accentText":"#ffffff","border":"#e6d4c3","heroBg":"#3d2318","heroText":"#fbf6f0","heroBorder":"rgba(255, 255, 255, 0.2)"}'::jsonb,
      '10px', 2),
    ('cafe', 'matcha', 'Matcha House', 'Calm matcha green and soft ivory; nav_3, slider, list',
      'Minimal Japanese-inspired tea & coffee house design with tranquil matcha green highlights.',
      '{"navbar":"nav_3","hero":"slider","catalog":"list"}'::jsonb,
      '{"headingFont":"\"Inter\", system-ui, sans-serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.025em"}'::jsonb,
      '{"bg":"#f7f8f3","surface":"#ffffff","surfaceAlt":"#eaeede","text":"#222b1e","muted":"#5b6954","accent":"#4f6f3d","accentText":"#ffffff","border":"#d8e0cb","heroBg":"#25331d","heroText":"#f7f8f3","heroBorder":"rgba(255, 255, 255, 0.16)"}'::jsonb,
      '12px', 3),
    ('cafe', 'latte', 'Oat Latte', 'Soft cappuccino beige and slate; nav_1, split, list',
      'Warm minimalist latte palette with clean readable menu rows for all-day cafés.',
      '{"navbar":"nav_1","hero":"split","catalog":"list"}'::jsonb,
      '{"headingFont":"\"Inter\", system-ui, sans-serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.025em"}'::jsonb,
      '{"bg":"#f8f4ee","surface":"#ffffff","surfaceAlt":"#eee6da","text":"#2a241f","muted":"#6d6055","accent":"#8a5a36","accentText":"#ffffff","border":"#e0d4c5","heroBg":"#2f2620","heroText":"#f8f4ee","heroBorder":"rgba(255, 255, 255, 0.16)"}'::jsonb,
      '10px', 4),

    -- Fresh Market (4)
    ('market', 'mandi', 'Fresh Mandi', 'Crisp leaf green on clean white; nav_1, split, list',
      'Clean, easy-to-scan emerald and white rate board built for daily fruit and vegetable shops.',
      '{"navbar":"nav_1","hero":"split","catalog":"list"}'::jsonb,
      '{"headingFont":"\"Inter\", system-ui, sans-serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.025em"}'::jsonb,
      '{"bg":"#f6faf6","surface":"#ffffff","surfaceAlt":"#e6f2e8","text":"#152b1b","muted":"#4d6b55","accent":"#1f7a3d","accentText":"#ffffff","border":"#cfe3d4","heroBg":"#144324","heroText":"#f6faf6","heroBorder":"rgba(255, 255, 255, 0.2)"}'::jsonb,
      '10px', 1),
    ('market', 'harvest', 'Citrus Harvest', 'Warm tangerine and cream; nav_2, slider, grid',
      'Bright, welcoming fruit-shop palette with warm citrus accents and vibrant produce cards.',
      '{"navbar":"nav_2","hero":"slider","catalog":"grid"}'::jsonb,
      '{"headingFont":"\"Inter\", system-ui, sans-serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":800,"letterSpacing":"-0.025em"}'::jsonb,
      '{"bg":"#fffaf3","surface":"#ffffff","surfaceAlt":"#feefdc","text":"#2e1e10","muted":"#755940","accent":"#d96b1b","accentText":"#ffffff","border":"#f0d8be","heroBg":"#3d220d","heroText":"#fffaf3","heroBorder":"rgba(255, 255, 255, 0.2)"}'::jsonb,
      '14px', 2),
    ('market', 'orchard', 'Orchard Crisp', 'Deep forest and apple cream; nav_1, full, tabs',
      'Premium orchard aesthetic tailored for organic produce boutiques and exotic fruit sellers.',
      '{"navbar":"nav_1","hero":"full","catalog":"tabs"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.015em"}'::jsonb,
      '{"bg":"#f8f7f2","surface":"#ffffff","surfaceAlt":"#ecead9","text":"#212b1f","muted":"#5b6958","accent":"#3d5e31","accentText":"#ffffff","border":"#d8dcc8","heroBg":"#1c2b18","heroText":"#f8f7f2","heroBorder":"rgba(255, 255, 255, 0.18)"}'::jsonb,
      '8px', 3),
    ('market', 'greens', 'Daily Greens', 'Teal sprout and bright white; nav_3, split, grid',
      'Ultra-clean modern grocer layout ideal for hydroponic farms, greens boxes and subscription baskets.',
      '{"navbar":"nav_3","hero":"split","catalog":"grid"}'::jsonb,
      '{"headingFont":"\"Inter\", system-ui, sans-serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.025em"}'::jsonb,
      '{"bg":"#f4faf8","surface":"#ffffff","surfaceAlt":"#dff1ec","text":"#122b27","muted":"#476962","accent":"#0f766e","accentText":"#ffffff","border":"#c8e3dc","heroBg":"#0d3d39","heroText":"#f4faf8","heroBorder":"rgba(255, 255, 255, 0.18)"}'::jsonb,
      '12px', 4),

    -- Grocery (4)
    ('grocery', 'pantry', 'Smart Pantry', 'Trustworthy navy and warm amber; nav_1, split, grid',
      'Clear, reliable navy and amber design crafted for neighbourhood supermarkets and provision stores.',
      '{"navbar":"nav_1","hero":"split","catalog":"grid"}'::jsonb,
      '{"headingFont":"\"Inter\", system-ui, sans-serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.025em"}'::jsonb,
      '{"bg":"#f6f8fb","surface":"#ffffff","surfaceAlt":"#e9eff7","text":"#111c2d","muted":"#516178","accent":"#d97706","accentText":"#ffffff","border":"#d6e0ec","heroBg":"#13294b","heroText":"#f6f8fb","heroBorder":"rgba(255, 255, 255, 0.2)"}'::jsonb,
      '10px', 1),
    ('grocery', 'everyday', 'Everyday Mart', 'Clean white and bright cobalt; nav_2, slider, tabs',
      'Modern quick-commerce look with crisp category tabs built for high-volume local marts.',
      '{"navbar":"nav_2","hero":"slider","catalog":"tabs"}'::jsonb,
      '{"headingFont":"\"Inter\", system-ui, sans-serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":800,"letterSpacing":"-0.03em"}'::jsonb,
      '{"bg":"#f8fafc","surface":"#ffffff","surfaceAlt":"#edf2f7","text":"#0f172a","muted":"#475569","accent":"#1d4ed8","accentText":"#ffffff","border":"#dbe3ec","heroBg":"#1e3a8a","heroText":"#f8fafc","heroBorder":"rgba(255, 255, 255, 0.18)"}'::jsonb,
      '12px', 2),
    ('grocery', 'bazaar', 'Spice Bazaar', 'Warm terracotta spice on ivory; nav_1, full, grid',
      'Rich warm tones made for dry fruits, masala stores, heritage grains and oil mills.',
      '{"navbar":"nav_1","hero":"full","catalog":"grid"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.015em"}'::jsonb,
      '{"bg":"#fcf6ee","surface":"#ffffff","surfaceAlt":"#f3e5d2","text":"#381f12","muted":"#755240","accent":"#a93d1f","accentText":"#ffffff","border":"#e5d0ba","heroBg":"#4a1f12","heroText":"#fcf6ee","heroBorder":"rgba(255, 255, 255, 0.2)"}'::jsonb,
      '8px', 3),
    ('grocery', 'organic-mart', 'Pure Organic', 'Earthy olive and linen white; nav_3, split, list',
      'Calm, trustworthy earth tones built for organic grocers, millet shops and zero-waste stores.',
      '{"navbar":"nav_3","hero":"split","catalog":"list"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":600,"letterSpacing":"-0.015em"}'::jsonb,
      '{"bg":"#f7f6f0","surface":"#ffffff","surfaceAlt":"#ecead9","text":"#25291d","muted":"#5f6653","accent":"#5b6e35","accentText":"#ffffff","border":"#dadbc7","heroBg":"#2c361a","heroText":"#f7f6f0","heroBorder":"rgba(255, 255, 255, 0.18)"}'::jsonb,
      '10px', 4)
)
insert into public.themes (business_type_id, slug, name, description, summary, layout, typography, colors, radius, sort_order, is_active)
select bt.id, ts.slug, ts.name, ts.description, ts.summary, ts.layout, ts.typography, ts.colors, ts.radius, ts.sort_order, true
from theme_seed ts
join public.business_types bt on bt.key = ts.bt_key
on conflict (business_type_id, slug) do update set
  name = excluded.name,
  description = excluded.description,
  summary = excluded.summary,
  layout = excluded.layout,
  typography = excluded.typography,
  colors = excluded.colors,
  radius = excluded.radius,
  sort_order = excluded.sort_order,
  is_active = true;

-- 3. Seed Layer A business_type_sections for all 4 new Business Types
insert into public.business_type_sections (business_type_id, section_key, enabled, default_enabled, default_position, label_override, description_override, default_settings)
select
  bt.id,
  sd.key,
  true,
  case
    when bt.key in ('market', 'grocery') and sd.key = 'team' then false
    else true
  end,
  sd.default_position,
  case
    when bt.key = 'boutique' and sd.key = 'highlights' then 'New Arrivals'
    when bt.key = 'boutique' and sd.key = 'catalogue' then 'Collections'
    when bt.key = 'boutique' and sd.key = 'team' then 'Our Designers'
    when bt.key = 'cafe' and sd.key = 'highlights' then 'Today''s Brew'
    when bt.key = 'cafe' and sd.key = 'catalogue' then 'Café Menu'
    when bt.key = 'cafe' and sd.key = 'team' then 'Our Baristas'
    when bt.key = 'market' and sd.key = 'highlights' then 'Today''s Fresh Picks'
    when bt.key = 'market' and sd.key = 'catalogue' then 'Daily Rate Board'
    when bt.key = 'market' and sd.key = 'schedule' then 'Market & Delivery Slots'
    when bt.key = 'grocery' and sd.key = 'highlights' then 'Weekly Deals & Combos'
    when bt.key = 'grocery' and sd.key = 'catalogue' then 'Everyday Essentials'
    when bt.key = 'grocery' and sd.key = 'schedule' then 'Store & Delivery Hours'
    else null
  end,
  null,
  '{}'::jsonb
from public.business_types bt
cross join public.section_definitions sd
where bt.key in ('boutique', 'cafe', 'market', 'grocery')
on conflict (business_type_id, section_key) do nothing;

-- 4. Seed 4 read-only demo tenants (demo-boutique, demo-cafe, demo-market, demo-grocery)
do $$
declare
  v_bt_boutique uuid; v_th_boutique uuid; v_demo_boutique uuid;
  v_bt_cafe uuid;     v_th_cafe uuid;     v_demo_cafe uuid;
  v_bt_market uuid;   v_th_market uuid;   v_demo_market uuid;
  v_bt_grocery uuid;  v_th_grocery uuid;  v_demo_grocery uuid;
begin
  select id into v_bt_boutique from public.business_types where key = 'boutique';
  select id into v_th_boutique from public.themes where business_type_id = v_bt_boutique and slug = 'atelier';
  select id into v_bt_cafe from public.business_types where key = 'cafe';
  select id into v_th_cafe from public.themes where business_type_id = v_bt_cafe and slug = 'terrace';
  select id into v_bt_market from public.business_types where key = 'market';
  select id into v_th_market from public.themes where business_type_id = v_bt_market and slug = 'mandi';
  select id into v_bt_grocery from public.business_types where key = 'grocery';
  select id into v_th_grocery from public.themes where business_type_id = v_bt_grocery and slug = 'pantry';

  -- BOUTIQUE DEMO
  insert into public.tenants (subdomain, business_name, owner_name, owner_email, owner_phone, business_type_id, theme_id, plan_tier, status, is_demo, subscription_ends_on, announcement_text, announcement_enabled, logo_text, seo)
  values ('demo-boutique', 'Kala Boutique', 'Demo Owner', 'demo-boutique@elite.example', '+91 98765 43210', v_bt_boutique, v_th_boutique, 'super', 'active', true, current_date + 3650, 'New festive silk & handloom collection now in store.', true, 'Kala Boutique', '{"description":"Curated ethnic wear, handloom sarees and custom bridal tailoring."}'::jsonb)
  on conflict (subdomain) do nothing;
  select id into v_demo_boutique from public.tenants where subdomain = 'demo-boutique';

  if v_demo_boutique is not null then
    insert into public.tenant_sections (tenant_id, section_key, title, description, position, enabled, settings)
    select v_demo_boutique, bts.section_key, coalesce(bts.label_override, sd.name), coalesce(bts.description_override, sd.description), bts.default_position, bts.default_enabled, bts.default_settings
    from public.business_type_sections bts join public.section_definitions sd on sd.key = bts.section_key
    where bts.business_type_id = v_bt_boutique
    on conflict (tenant_id, section_key) do nothing;

    if not exists (select 1 from public.branches where tenant_id = v_demo_boutique) then
      insert into public.branches (tenant_id, name, address, primary_phone, email, whatsapp_number, hours, order_cutoff_note, is_primary, position)
      values (v_demo_boutique, 'Flagship Studio', '18 Khader Nawaz Khan Rd, Chennai', '+91 98765 43210', 'hello@kalaboutique.example', '+91 98765 43210', 'Mon – Sun · 10:30 AM – 8:30 PM', 'Custom blouse stitching takes 5–7 days', true, 0);
    end if;
    if not exists (select 1 from public.slides where tenant_id = v_demo_boutique) then
      insert into public.slides (tenant_id, device, eyebrow, title, subtitle, cta_label, gradient, position, enabled) values
        (v_demo_boutique, 'desktop', 'Festive edit', 'Handwoven sarees for timeless celebrations', 'Pure Kanjeevaram silks, soft linens and custom-fit blouses tailored to you.', 'Enquire Now', 'linear-gradient(135deg, rgba(74,18,34,0.92), rgba(36,32,29,0.95))', 0, true),
        (v_demo_boutique, 'desktop', 'Custom studio', 'Made-to-measure bridal & occasion wear', 'Book a private fitting session and choose fabrics directly with our designers.', 'Book Fitting', 'linear-gradient(135deg, rgba(49,59,45,0.9), rgba(23,43,77,0.95))', 1, true);
    end if;
    if not exists (select 1 from public.highlights where tenant_id = v_demo_boutique) then
      insert into public.highlights (tenant_id, title, body, price_tag, active_from, active_to, position, enabled) values
        (v_demo_boutique, 'Pastel Organza Edit', 'Lightweight floral drapes perfect for daytime functions.', 'From ₹4,800', current_date - 7, current_date + 365, 0, true),
        (v_demo_boutique, 'Custom Bridal Blouse', 'Hand-embroidered zari work with guaranteed fitting trial.', 'From ₹3,500', current_date - 7, current_date + 365, 1, true),
        (v_demo_boutique, 'Handblock Cotton Kurta Sets', 'Breathable everyday sets in fresh indigo & sage prints.', '₹2,150', current_date - 7, current_date + 365, 2, true);
    end if;
    if not exists (select 1 from public.catalogue_items where tenant_id = v_demo_boutique) then
      insert into public.catalogue_items (tenant_id, category_name, name, price_display, description, badge, attributes, available, position) values
        (v_demo_boutique, 'Sarees', 'Pure Silk Kanjeevaram', '₹14,500', 'Handwoven zari border with contrast pallu.', 'Signature', '{"size":"6.2m + blouse","availabilityTag":"In stock"}'::jsonb, true, 0),
        (v_demo_boutique, 'Sarees', 'Handloom Linen Drape', '₹4,200', 'Effortless summer saree with tassel finish.', 'New', '{"size":"6.2m + blouse","availabilityTag":"New arrival"}'::jsonb, true, 1),
        (v_demo_boutique, 'Kurta Sets', 'Indigo Block-Print Set', '₹2,450', '3-piece cotton kurta, straight pant & mul dupatta.', null, '{"size":"S–XXL","availabilityTag":"In stock"}'::jsonb, true, 2),
        (v_demo_boutique, 'Bridal', 'Custom Zari Lehenga', '₹28,000', 'Tailored to measure with handwork bodice.', 'Custom', '{"size":"Custom fit","availabilityTag":"Made to order"}'::jsonb, true, 3);
    end if;
    if not exists (select 1 from public.schedule_entries where tenant_id = v_demo_boutique) then
      insert into public.schedule_entries (tenant_id, day_or_label, time_range, detail, position) values
        (v_demo_boutique, 'Monday – Saturday', '10:30 AM – 8:30 PM', 'Walk-in browsing & fitting room open', 0),
        (v_demo_boutique, 'Sunday', '11:30 AM – 7:00 PM', 'Private bridal consultations available', 1);
    end if;
    if not exists (select 1 from public.gallery_items where tenant_id = v_demo_boutique) then
      insert into public.gallery_items (tenant_id, kind, category, title, tint, position) values
        (v_demo_boutique, 'photo', 'Sarees', 'Festive Silk Collection', '#d9c5bd', 0),
        (v_demo_boutique, 'photo', 'Studio', 'Tailoring Table & Fabrics', '#e8dfd5', 1),
        (v_demo_boutique, 'photo', 'Bridal', 'Hand-Embroidered Detailing', '#d8cfd2', 2);
    end if;
    if not exists (select 1 from public.team_members where tenant_id = v_demo_boutique) then
      insert into public.team_members (tenant_id, name, role, bio, visible, position) values
        (v_demo_boutique, 'Ananya Rao', 'Lead Designer', '10+ years crafting modern Indian silhouettes and handloom edits.', true, 0),
        (v_demo_boutique, 'Meera K.', 'Master Tailor', 'Specialist in bridal blouse fittings and custom drape finishing.', true, 1);
    end if;
    if not exists (select 1 from public.about_blocks where tenant_id = v_demo_boutique) then
      insert into public.about_blocks (tenant_id, block_type, content, position) values
        (v_demo_boutique, 'heading', 'Crafted with heritage fabrics', 0),
        (v_demo_boutique, 'text', 'We partner directly with weavers across India to bring curated silks, handblock cottons and custom tailoring under one roof.', 1);
    end if;
    if not exists (select 1 from public.faqs where tenant_id = v_demo_boutique) then
      insert into public.faqs (tenant_id, question, answer, position) values
        (v_demo_boutique, 'Do you offer custom stitching?', 'Yes — standard blouses take 5 days and bridal embroidery takes 2–3 weeks.', 0),
        (v_demo_boutique, 'Can I reserve a saree on WhatsApp?', 'Absolutely. Send us the piece name and we will hold it for 24 hours.', 1);
    end if;
    if not exists (select 1 from public.reviews where tenant_id = v_demo_boutique) then
      insert into public.reviews (tenant_id, source, author, rating, comment, reviewed_at_label, visible) values
        (v_demo_boutique, 'google', 'Divya M.', 5, 'Stunning saree collection and my blouse fit perfectly on the very first trial!', '2 weeks ago', true);
    end if;
  end if;

  -- CAFÉ DEMO
  insert into public.tenants (subdomain, business_name, owner_name, owner_email, owner_phone, business_type_id, theme_id, plan_tier, status, is_demo, subscription_ends_on, announcement_text, announcement_enabled, logo_text, seo)
  values ('demo-cafe', 'Roastroom Café', 'Demo Owner', 'demo-cafe@elite.example', '+91 98765 43210', v_bt_cafe, v_th_cafe, 'super', 'active', true, current_date + 3650, 'New weekend single-origin pour-over flight now pouring till 6 PM.', true, 'Roastroom', '{"description":"Specialty coffee, cold brews and fresh all-day brunch plates."}'::jsonb)
  on conflict (subdomain) do nothing;
  select id into v_demo_cafe from public.tenants where subdomain = 'demo-cafe';

  if v_demo_cafe is not null then
    insert into public.tenant_sections (tenant_id, section_key, title, description, position, enabled, settings)
    select v_demo_cafe, bts.section_key, coalesce(bts.label_override, sd.name), coalesce(bts.description_override, sd.description), bts.default_position, bts.default_enabled, bts.default_settings
    from public.business_type_sections bts join public.section_definitions sd on sd.key = bts.section_key
    where bts.business_type_id = v_bt_cafe
    on conflict (tenant_id, section_key) do nothing;

    if not exists (select 1 from public.branches where tenant_id = v_demo_cafe) then
      insert into public.branches (tenant_id, name, address, primary_phone, email, whatsapp_number, hours, order_cutoff_note, is_primary, position)
      values (v_demo_cafe, 'Main Coffee Bar', '74 12th Main, Indiranagar, Bengaluru', '+91 98765 43210', 'hello@roastroom.example', '+91 98765 43210', 'Daily · 8:00 AM – 10:30 PM', 'Bulk office coffee orders need 2h notice', true, 0);
    end if;
    if not exists (select 1 from public.slides where tenant_id = v_demo_cafe) then
      insert into public.slides (tenant_id, device, eyebrow, title, subtitle, cta_label, gradient, position, enabled) values
        (v_demo_cafe, 'desktop', 'House roast', 'Small-batch espresso pulled fresh daily', 'Single-origin Chikmagalur beans paired with flaky bakes and hearty brunch plates.', 'Reserve / Order', 'linear-gradient(135deg, rgba(61,35,24,0.92), rgba(23,19,16,0.95))', 0, true),
        (v_demo_cafe, 'desktop', 'Cool down', '18-hour slow-steeped cold brews', 'Try orange zest tonic, vanilla oat cold brew or iced matcha all week long.', 'See Menu', 'linear-gradient(135deg, rgba(37,51,29,0.9), rgba(23,19,16,0.95))', 1, true);
    end if;
    if not exists (select 1 from public.highlights where tenant_id = v_demo_cafe) then
      insert into public.highlights (tenant_id, title, body, price_tag, active_from, active_to, position, enabled) values
        (v_demo_cafe, 'Orange Espresso Tonic', 'Bright citrus tonic layered with a double ristretto shot.', '₹260', current_date - 7, current_date + 365, 0, true),
        (v_demo_cafe, 'Weekend Brunch Combo', 'Choice of sourdough toast + specialty latte + butter croissant.', '₹590', current_date - 7, current_date + 365, 1, true),
        (v_demo_cafe, 'House Beans (250g)', 'Medium-dark chocolate roast ground fresh for your brewer.', '₹480', current_date - 7, current_date + 365, 2, true);
    end if;
    if not exists (select 1 from public.catalogue_items where tenant_id = v_demo_cafe) then
      insert into public.catalogue_items (tenant_id, category_name, name, price_display, description, badge, attributes, available, position) values
        (v_demo_cafe, 'Coffee', 'Flat White', '₹210', 'Silky microfoam over a double house espresso shot.', 'Popular', '{"serving":"220ml","dietaryTag":"Hot"}'::jsonb, true, 0),
        (v_demo_cafe, 'Cold Brew', 'Classic Iced Cold Brew', '₹230', 'Smooth 18-hour steeped estate coffee served over clear ice.', 'Best', '{"serving":"300ml","dietaryTag":"Iced"}'::jsonb, true, 1),
        (v_demo_cafe, 'Matcha', 'Oat Matcha Latte', '₹290', 'Ceremonial grade matcha whisked with creamy oat milk.', 'Vegan', '{"serving":"250ml","dietaryTag":"Vegan"}'::jsonb, true, 2),
        (v_demo_cafe, 'Kitchen', 'Avocado Sourdough Toast', '₹340', 'Smashed avocado, cherry tomatoes and toasted sesame.', null, '{"serving":"2 slices","dietaryTag":"Veg"}'::jsonb, true, 3);
    end if;
    if not exists (select 1 from public.schedule_entries where tenant_id = v_demo_cafe) then
      insert into public.schedule_entries (tenant_id, day_or_label, time_range, detail, position) values
        (v_demo_cafe, 'Monday – Friday', '8:00 AM – 10:00 PM', 'All-day breakfast until 4 PM', 0),
        (v_demo_cafe, 'Saturday – Sunday', '8:30 AM – 11:00 PM', 'Weekend pour-over bar & brunch', 1);
    end if;
    if not exists (select 1 from public.gallery_items where tenant_id = v_demo_cafe) then
      insert into public.gallery_items (tenant_id, kind, category, title, tint, position) values
        (v_demo_cafe, 'photo', 'Drinks', 'Latte Art Pour', '#d8c3ae', 0),
        (v_demo_cafe, 'photo', 'Space', 'Sunlit Corner Seating', '#e6d8c8', 1),
        (v_demo_cafe, 'photo', 'Food', 'Brunch Table Spread', '#cbb59e', 2);
    end if;
    if not exists (select 1 from public.team_members where tenant_id = v_demo_cafe) then
      insert into public.team_members (tenant_id, name, role, bio, visible, position) values
        (v_demo_cafe, 'Vikram S.', 'Head Roaster', 'Curates seasonal lots directly from South Indian coffee estates.', true, 0),
        (v_demo_cafe, 'Neha P.', 'Lead Barista', 'Passionate about dialled-in espresso and oat milk textures.', true, 1);
    end if;
    if not exists (select 1 from public.about_blocks where tenant_id = v_demo_cafe) then
      insert into public.about_blocks (tenant_id, block_type, content, position) values
        (v_demo_cafe, 'heading', 'Roasted locally, poured with care', 0),
        (v_demo_cafe, 'text', 'Roastroom is a calm neighbourhood corner built for great conversations, slow mornings and freshly roasted Indian coffee.', 1);
    end if;
    if not exists (select 1 from public.faqs where tenant_id = v_demo_cafe) then
      insert into public.faqs (tenant_id, question, answer, position) values
        (v_demo_cafe, 'Do you have vegan milk options?', 'Yes! Oat and almond milk are available for every espresso and matcha drink.', 0),
        (v_demo_cafe, 'Can we reserve a table for 6+?', 'Yes, send a quick request below or message us on WhatsApp.', 1);
    end if;
    if not exists (select 1 from public.reviews where tenant_id = v_demo_cafe) then
      insert into public.reviews (tenant_id, source, author, rating, comment, reviewed_at_label, visible) values
        (v_demo_cafe, 'google', 'Rohan D.', 5, 'Easily the best flat white and sourdough toast in the neighbourhood!', '1 week ago', true);
    end if;
  end if;

  -- FRESH MARKET DEMO (Fruits & Vegetables)
  insert into public.tenants (subdomain, business_name, owner_name, owner_email, owner_phone, business_type_id, theme_id, plan_tier, status, is_demo, subscription_ends_on, announcement_text, announcement_enabled, logo_text, seo)
  values ('demo-market', 'GreenLeaf Fresh Market', 'Demo Owner', 'demo-market@elite.example', '+91 98765 43210', v_bt_market, v_th_market, 'super', 'active', true, current_date + 3650, 'Fresh morning farm stock arrived at 6:30 AM — today''s rates updated below.', true, 'GreenLeaf', '{"description":"Daily updated fruit and vegetable price board with quick WhatsApp home delivery."}'::jsonb)
  on conflict (subdomain) do nothing;
  select id into v_demo_market from public.tenants where subdomain = 'demo-market';

  if v_demo_market is not null then
    insert into public.tenant_sections (tenant_id, section_key, title, description, position, enabled, settings)
    select v_demo_market, bts.section_key, coalesce(bts.label_override, sd.name), coalesce(bts.description_override, sd.description), bts.default_position, bts.default_enabled, bts.default_settings
    from public.business_type_sections bts join public.section_definitions sd on sd.key = bts.section_key
    where bts.business_type_id = v_bt_market
    on conflict (tenant_id, section_key) do nothing;

    if not exists (select 1 from public.branches where tenant_id = v_demo_market) then
      insert into public.branches (tenant_id, name, address, primary_phone, email, whatsapp_number, hours, order_cutoff_note, is_primary, position)
      values (v_demo_market, 'Main Market Stall', '12 Market Road, Velachery, Chennai', '+91 98765 43210', 'orders@greenleaf.example', '+91 98765 43210', 'Daily · 6:30 AM – 9:00 PM', 'Order before 6 PM for same-day delivery', true, 0);
    end if;
    if not exists (select 1 from public.slides where tenant_id = v_demo_market) then
      insert into public.slides (tenant_id, device, eyebrow, title, subtitle, cta_label, gradient, position, enabled) values
        (v_demo_market, 'desktop', 'Morning mandi', 'Farm-fresh fruits & vegetables every morning', 'Check today''s updated rates per kg and send your list directly on WhatsApp.', 'Order on WhatsApp', 'linear-gradient(135deg, rgba(20,67,36,0.94), rgba(13,61,57,0.95))', 0, true),
        (v_demo_market, 'desktop', 'Seasonal picks', 'Hand-sorted seasonal fruits & greens', 'Zero cold-storage wilt — crisp morning harvests delivered to your door.', 'Today''s Rates', 'linear-gradient(135deg, rgba(61,34,13,0.92), rgba(20,67,36,0.95))', 1, true);
    end if;
    if not exists (select 1 from public.highlights where tenant_id = v_demo_market) then
      insert into public.highlights (tenant_id, title, body, price_tag, active_from, active_to, position, enabled) values
        (v_demo_market, 'Ratnagiri Alphonso Box', 'Naturally ripened half-dozen sweet mangoes arrived today.', '₹680 / 6 pcs', current_date - 7, current_date + 365, 0, true),
        (v_demo_market, 'Country Tomato Drop', 'Firm, juicy farm tomatoes freshly harvested this morning.', '₹38 / kg', current_date - 7, current_date + 365, 1, true),
        (v_demo_market, 'Family Greens Combo', 'Spinach, coriander, mint, curry leaves & methi bundle.', '₹90 / combo', current_date - 7, current_date + 365, 2, true);
    end if;
    if not exists (select 1 from public.catalogue_items where tenant_id = v_demo_market) then
      insert into public.catalogue_items (tenant_id, category_name, name, price_display, description, badge, attributes, available, position) values
        (v_demo_market, 'Vegetables', 'Country Tomato', '₹38', 'Fresh local harvest.', 'Today', '{"unit":"per kg","freshnessTag":"Farm Fresh"}'::jsonb, true, 0),
        (v_demo_market, 'Vegetables', 'Small Onion (Shallots)', '₹75', 'Peeled & unpeeled available.', null, '{"unit":"per kg","freshnessTag":"Farm Fresh"}'::jsonb, true, 1),
        (v_demo_market, 'Fruits', 'Shimla Apple', '₹180', 'Crisp & sweet export-grade apples.', 'Fresh', '{"unit":"per kg","freshnessTag":"Seasonal"}'::jsonb, true, 2),
        (v_demo_market, 'Leafy Greens', 'Organic Palak Bunch', '₹28', 'Zero-pesticide morning harvest.', 'Organic', '{"unit":"per bunch","freshnessTag":"Organic"}'::jsonb, true, 3);
    end if;
    if not exists (select 1 from public.schedule_entries where tenant_id = v_demo_market) then
      insert into public.schedule_entries (tenant_id, day_or_label, time_range, detail, position) values
        (v_demo_market, 'Morning Delivery', '7:00 AM – 10:00 AM', 'Orders placed before 6:30 AM', 0),
        (v_demo_market, 'Evening Delivery', '5:00 PM – 8:00 PM', 'Fresh restock arrives at 4:00 PM', 1);
    end if;
    if not exists (select 1 from public.gallery_items where tenant_id = v_demo_market) then
      insert into public.gallery_items (tenant_id, kind, category, title, tint, position) values
        (v_demo_market, 'photo', 'Produce', 'Morning Greens Rack', '#cfe3d4', 0),
        (v_demo_market, 'photo', 'Fruits', 'Seasonal Mango Crates', '#f6dfc1', 1),
        (v_demo_market, 'photo', 'Packing', 'Clean Home Delivery Baskets', '#d8e8dc', 2);
    end if;
    if not exists (select 1 from public.about_blocks where tenant_id = v_demo_market) then
      insert into public.about_blocks (tenant_id, block_type, content, position) values
        (v_demo_market, 'heading', 'Directly sourced every sunrise', 0),
        (v_demo_market, 'text', 'We handpick every basket at the morning farmers'' market so your kitchen always gets fresh, honest-priced produce.', 1);
    end if;
    if not exists (select 1 from public.faqs where tenant_id = v_demo_market) then
      insert into public.faqs (tenant_id, question, answer, position) values
        (v_demo_market, 'How often are prices updated?', 'We update our rate board every morning by 7 AM.', 0),
        (v_demo_market, 'Is there a minimum order for home delivery?', 'Free neighbourhood delivery on orders above ₹300.', 1);
    end if;
    if not exists (select 1 from public.reviews where tenant_id = v_demo_market) then
      insert into public.reviews (tenant_id, source, author, rating, comment, reviewed_at_label, visible) values
        (v_demo_market, 'google', 'Suresh B.', 5, 'Checking the morning prices on their link before sending my WhatsApp list saves so much time!', '5 days ago', true);
    end if;
  end if;

  -- GROCERY DEMO
  insert into public.tenants (subdomain, business_name, owner_name, owner_email, owner_phone, business_type_id, theme_id, plan_tier, status, is_demo, subscription_ends_on, announcement_text, announcement_enabled, logo_text, seo)
  values ('demo-grocery', 'Shree Pantry Mart', 'Demo Owner', 'demo-grocery@elite.example', '+91 98765 43210', v_bt_grocery, v_th_grocery, 'super', 'active', true, current_date + 3650, 'Monthly family ration combo — save ₹250 this week on orders above ₹2,000.', true, 'Shree Pantry', '{"description":"Neighbourhood grocery store for staples, cold-pressed oils, dairy & household essentials."}'::jsonb)
  on conflict (subdomain) do nothing;
  select id into v_demo_grocery from public.tenants where subdomain = 'demo-grocery';

  if v_demo_grocery is not null then
    insert into public.tenant_sections (tenant_id, section_key, title, description, position, enabled, settings)
    select v_demo_grocery, bts.section_key, coalesce(bts.label_override, sd.name), coalesce(bts.description_override, sd.description), bts.default_position, bts.default_enabled, bts.default_settings
    from public.business_type_sections bts join public.section_definitions sd on sd.key = bts.section_key
    where bts.business_type_id = v_bt_grocery
    on conflict (tenant_id, section_key) do nothing;

    if not exists (select 1 from public.branches where tenant_id = v_demo_grocery) then
      insert into public.branches (tenant_id, name, address, primary_phone, email, whatsapp_number, hours, order_cutoff_note, is_primary, position)
      values (v_demo_grocery, 'Main Store', '88 Anna Salai, Madurai', '+91 98765 43210', 'orders@shreepantry.example', '+91 98765 43210', 'Daily · 7:30 AM – 9:30 PM', 'Same-day delivery within 3 km', true, 0);
    end if;
    if not exists (select 1 from public.slides where tenant_id = v_demo_grocery) then
      insert into public.slides (tenant_id, device, eyebrow, title, subtitle, cta_label, gradient, position, enabled) values
        (v_demo_grocery, 'desktop', 'Neighbourhood mart', 'Everyday groceries & monthly ration packs', 'Send your shopping list on WhatsApp and get neatly packed essentials delivered fast.', 'Order Groceries', 'linear-gradient(135deg, rgba(19,41,75,0.94), rgba(30,58,138,0.92))', 0, true),
        (v_demo_grocery, 'desktop', 'Save more', 'Weekly combo offers on rice, dal & oil', 'Quality-checked staples at honest local prices with no hidden app fees.', 'Weekly Deals', 'linear-gradient(135deg, rgba(74,31,18,0.92), rgba(19,41,75,0.94))', 1, true);
    end if;
    if not exists (select 1 from public.highlights where tenant_id = v_demo_grocery) then
      insert into public.highlights (tenant_id, title, body, price_tag, active_from, active_to, position, enabled) values
        (v_demo_grocery, 'Monthly Family Ration Pack', '5kg Ponni rice, 2kg toor dal, 2L oil & spices bundled.', '₹1,499', current_date - 7, current_date + 365, 0, true),
        (v_demo_grocery, 'Cold-Pressed Gingelly Oil', 'Freshly milled wood-pressed sesame oil — limited batch.', '₹390 / 1 L', current_date - 7, current_date + 365, 1, true),
        (v_demo_grocery, 'Breakfast Essentials Combo', 'Oats, honey, filter coffee powder & brown bread.', '₹460', current_date - 7, current_date + 365, 2, true);
    end if;
    if not exists (select 1 from public.catalogue_items where tenant_id = v_demo_grocery) then
      insert into public.catalogue_items (tenant_id, category_name, name, price_display, description, badge, attributes, available, position) values
        (v_demo_grocery, 'Staples', 'Aged Ponni Boiled Rice', '₹340', 'Cleaned & sorted premium daily cooking rice.', 'Best Seller', '{"packSize":"5 kg","stockTag":"In stock"}'::jsonb, true, 0),
        (v_demo_grocery, 'Oils', 'Wood-Pressed Groundnut Oil', '₹285', 'Unrefined cold-pressed cooking oil.', 'Pure', '{"packSize":"1 L","stockTag":"Best Value"}'::jsonb, true, 1),
        (v_demo_grocery, 'Dals & Grains', 'Premium Toor Dal', '₹165', 'Unpolished protein-rich yellow lentils.', null, '{"packSize":"1 kg","stockTag":"In stock"}'::jsonb, true, 2),
        (v_demo_grocery, 'Combos', 'Starter Kitchen Combo', '₹899', 'Rice, dal, oil, sugar & salt essentials bundle.', 'Save 12%', '{"packSize":"Bundle","stockTag":"Combo"}'::jsonb, true, 3);
    end if;
    if not exists (select 1 from public.schedule_entries where tenant_id = v_demo_grocery) then
      insert into public.schedule_entries (tenant_id, day_or_label, time_range, detail, position) values
        (v_demo_grocery, 'Store Hours', '7:30 AM – 9:30 PM', 'Open all 7 days', 0),
        (v_demo_grocery, 'Express Delivery', 'Within 2 hours', 'Orders above ₹500 qualify for free delivery', 1);
    end if;
    if not exists (select 1 from public.gallery_items where tenant_id = v_demo_grocery) then
      insert into public.gallery_items (tenant_id, kind, category, title, tint, position) values
        (v_demo_grocery, 'photo', 'Staples', 'Grains & Pulses Section', '#e6d8c3', 0),
        (v_demo_grocery, 'photo', 'Oils', 'Cold-Pressed Oil Bottles', '#f1dfc2', 1),
        (v_demo_grocery, 'photo', 'Delivery', 'Ready Packed Monthly Boxes', '#d6e0ec', 2);
    end if;
    if not exists (select 1 from public.about_blocks where tenant_id = v_demo_grocery) then
      insert into public.about_blocks (tenant_id, block_type, content, position) values
        (v_demo_grocery, 'heading', 'Your trusted neighbourhood grocer', 0),
        (v_demo_grocery, 'text', 'Serving families for over 18 years with clean grains, cold-pressed oils and personal service — now just a WhatsApp away.', 1);
    end if;
    if not exists (select 1 from public.faqs where tenant_id = v_demo_grocery) then
      insert into public.faqs (tenant_id, question, answer, position) values
        (v_demo_grocery, 'Can I pay by UPI on delivery?', 'Yes, cash and all UPI apps are accepted at your doorstep.', 0),
        (v_demo_grocery, 'Do you accept monthly bulk lists?', 'Yes! Send your list on WhatsApp or use the form below.', 1);
    end if;
    if not exists (select 1 from public.reviews where tenant_id = v_demo_grocery) then
      insert into public.reviews (tenant_id, source, author, rating, comment, reviewed_at_label, visible) values
        (v_demo_grocery, 'google', 'Lakshmi V.', 5, 'Honest prices, super clean grains and they always deliver right on time!', '3 weeks ago', true);
    end if;
  end if;
end $$;

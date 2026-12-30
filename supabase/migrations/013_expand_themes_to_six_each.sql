-- ============================================================================
-- Migration 013: Expand Every Business Type to 6 Themes (7 BTs x 6 = 42 total)
-- Fully idempotent (safe to re-run).
-- ============================================================================

with theme_seed(bt_key, slug, name, description, summary, layout, typography, colors, radius, sort_order) as (
  values
    -- Bakery (+2)
    ('bakery','obsidian-gold','Obsidian Patisserie','Matte charcoal and champagne gold; nav_3, slider, list',
      'Sleek luxury patisserie aesthetic with matte charcoal surfaces and warm champagne gold accents.',
      '{"navbar":"nav_3","hero":"slider","catalog":"list"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":600,"letterSpacing":"-0.015em"}'::jsonb,
      '{"bg":"#111214","surface":"#191b1f","surfaceAlt":"#23262c","text":"#f5f2eb","muted":"#a9a69d","accent":"#d4af6a","accentText":"#111214","border":"#2c3038","heroBg":"#0b0c0e","heroText":"#f5f2eb","heroBorder":"rgba(212, 175, 106, 0.25)"}'::jsonb,
      '6px', 5),
    ('bakery','pistachio','Pistachio Cream','Botanical pistachio and buttercream; nav_2, split, tabs',
      'Fresh modern dessert café palette blending soft pistachio green with crisp buttercream white.',
      '{"navbar":"nav_2","hero":"split","catalog":"tabs"}'::jsonb,
      '{"headingFont":"\"Inter\", system-ui, sans-serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.025em"}'::jsonb,
      '{"bg":"#f6f9f2","surface":"#ffffff","surfaceAlt":"#e6efe0","text":"#1f2c1c","muted":"#566852","accent":"#4d7c3f","accentText":"#ffffff","border":"#d3e0ca","heroBg":"#243b1e","heroText":"#f6f9f2","heroBorder":"rgba(255, 255, 255, 0.18)"}'::jsonb,
      '14px', 6),

    -- Gym (+2)
    ('gym','performance-lab','Performance Lab','Graphite dark and electric cyan; nav_3, full, tabs',
      'Precision sports-science dark aesthetic with subtle graphite cards and sharp cyan highlights.',
      '{"navbar":"nav_3","hero":"full","catalog":"tabs"}'::jsonb,
      '{"headingFont":"\"Inter\", system-ui, sans-serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":800,"letterSpacing":"-0.03em"}'::jsonb,
      '{"bg":"#0b1015","surface":"#131a22","surfaceAlt":"#1c2530","text":"#eef4f8","muted":"#8ea0b2","accent":"#06b6d4","accentText":"#06151b","border":"#25313e","heroBg":"#06090d","heroText":"#eef4f8","heroBorder":"rgba(6, 182, 212, 0.25)"}'::jsonb,
      '10px', 5),
    ('gym','sandstone','Sandstone Studio','Warm sand and muted terracotta; nav_2, slider, list',
      'Architectural boutique pilates and recovery studio aesthetic with calm desert tones.',
      '{"navbar":"nav_2","hero":"slider","catalog":"list"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":600,"letterSpacing":"-0.015em"}'::jsonb,
      '{"bg":"#f8f4ef","surface":"#ffffff","surfaceAlt":"#eee6dc","text":"#2c241e","muted":"#6e6055","accent":"#9f5a3e","accentText":"#ffffff","border":"#dfd3c5","heroBg":"#3d2c22","heroText":"#f8f4ef","heroBorder":"rgba(255, 255, 255, 0.18)"}'::jsonb,
      '12px', 6),

    -- Salon (+2)
    ('salon','velvet-plum','Velvet Plum','Deep plum and soft blush gold; nav_2, split, tabs',
      'Modern luxury beauty studio theme pairing deep velvet plum with refined ivory and rose accents.',
      '{"navbar":"nav_2","hero":"split","catalog":"tabs"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":600,"letterSpacing":"-0.015em"}'::jsonb,
      '{"bg":"#faf5f7","surface":"#ffffff","surfaceAlt":"#f1e5ea","text":"#2d1a26","muted":"#6c5262","accent":"#6d2e4e","accentText":"#ffffff","border":"#e3d1d9","heroBg":"#351526","heroText":"#faf5f7","heroBorder":"rgba(255, 255, 255, 0.18)"}'::jsonb,
      '10px', 5),
    ('salon','slate-atelier','Slate Minimal','Warm stone and crisp obsidian; nav_1, slider, grid',
      'Architectural unisex hair studio aesthetic with razor-sharp contrast and calm stone neutrality.',
      '{"navbar":"nav_1","hero":"slider","catalog":"grid"}'::jsonb,
      '{"headingFont":"\"Inter\", system-ui, sans-serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.03em"}'::jsonb,
      '{"bg":"#f4f4f2","surface":"#ffffff","surfaceAlt":"#e7e6e2","text":"#18181b","muted":"#5a5a5f","accent":"#27272a","accentText":"#fafafa","border":"#d9d8d3","heroBg":"#18181b","heroText":"#f4f4f2","heroBorder":"rgba(255, 255, 255, 0.14)"}'::jsonb,
      '6px', 6),

    -- Boutique (+2)
    ('boutique','noir-couture','Noir Couture','Gallery matte black and pearl white; nav_3, full, grid',
      'High-fashion editorial dark canvas designed to let silk textures and lookbook photography pop.',
      '{"navbar":"nav_3","hero":"full","catalog":"grid"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":600,"letterSpacing":"-0.015em"}'::jsonb,
      '{"bg":"#0f0f10","surface":"#171719","surfaceAlt":"#222225","text":"#f7f5f2","muted":"#a8a49e","accent":"#e7e1d6","accentText":"#0f0f10","border":"#2c2c30","heroBg":"#09090a","heroText":"#f7f5f2","heroBorder":"rgba(255, 255, 255, 0.15)"}'::jsonb,
      '2px', 5),
    ('boutique','terracotta-loom','Terracotta Loom','Raw silk cream and terracotta clay; nav_2, slider, tabs',
      'Warm artisan handloom palette celebrating earthy clay tones, woven cottons and resort wear.',
      '{"navbar":"nav_2","hero":"slider","catalog":"tabs"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.015em"}'::jsonb,
      '{"bg":"#fcf7f3","surface":"#ffffff","surfaceAlt":"#f3e7de","text":"#2f1e18","muted":"#70574d","accent":"#a84a2f","accentText":"#ffffff","border":"#e5d1c3","heroBg":"#421f15","heroText":"#fcf7f3","heroBorder":"rgba(255, 255, 255, 0.18)"}'::jsonb,
      '8px', 6),

    -- Café (+2)
    ('cafe','nordic-brew','Nordic Brew','Scandinavian slate white and deep ink; nav_3, full, grid',
      'Ultra-clean minimalist coffee bar layout inspired by modern Nordic roasteries and bakeries.',
      '{"navbar":"nav_3","hero":"full","catalog":"grid"}'::jsonb,
      '{"headingFont":"\"Inter\", system-ui, sans-serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.03em"}'::jsonb,
      '{"bg":"#f7f8fa","surface":"#ffffff","surfaceAlt":"#ebeff4","text":"#111827","muted":"#596579","accent":"#1e293b","accentText":"#f8fafc","border":"#dce2eb","heroBg":"#0f172a","heroText":"#f8fafc","heroBorder":"rgba(255, 255, 255, 0.14)"}'::jsonb,
      '6px', 5),
    ('cafe','cinnamon-club','Cinnamon Club','Warm burgundy roast and oat milk; nav_1, slider, tabs',
      'Inviting bistro-café aesthetic combining rich spiced burgundy with soft oat milk surfaces.',
      '{"navbar":"nav_1","hero":"slider","catalog":"tabs"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.015em"}'::jsonb,
      '{"bg":"#faf4f1","surface":"#ffffff","surfaceAlt":"#f1e3dd","text":"#331b19","muted":"#70514e","accent":"#7c2d2e","accentText":"#ffffff","border":"#e3ccc7","heroBg":"#3f1718","heroText":"#faf4f1","heroBorder":"rgba(255, 255, 255, 0.18)"}'::jsonb,
      '10px', 6),

    -- Fresh Market (+2)
    ('market','midnight-organic','Midnight Organic','Deep pine dark mode and fresh sage; nav_2, full, list',
      'Distinctive farm-to-table dark aesthetic crafted for organic produce boxes and gourmet markets.',
      '{"navbar":"nav_2","hero":"full","catalog":"list"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":600,"letterSpacing":"-0.015em"}'::jsonb,
      '{"bg":"#101a15","surface":"#17241d","surfaceAlt":"#203128","text":"#eef5f0","muted":"#9bb5a5","accent":"#65c18c","accentText":"#0d1b13","border":"#293e33","heroBg":"#0a120e","heroText":"#eef5f0","heroBorder":"rgba(101, 193, 140, 0.22)"}'::jsonb,
      '10px', 5),
    ('market','berry-vine','Berry & Vine','Crisp white with orchard berry accents; nav_1, split, tabs',
      'Fresh modern fruit-market layout accented with rich orchard berry tones for quick morning scanning.',
      '{"navbar":"nav_1","hero":"split","catalog":"tabs"}'::jsonb,
      '{"headingFont":"\"Inter\", system-ui, sans-serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.025em"}'::jsonb,
      '{"bg":"#fcf8fa","surface":"#ffffff","surfaceAlt":"#f3e7ee","text":"#291824","muted":"#6d5364","accent":"#9b2c5c","accentText":"#ffffff","border":"#e5d1dc","heroBg":"#3f1427","heroText":"#fcf8fa","heroBorder":"rgba(255, 255, 255, 0.18)"}'::jsonb,
      '12px', 6),

    -- Grocery (+2)
    ('grocery','mint-express','Mint Express','Fresh emerald mint on crisp white; nav_3, slider, grid',
      'Clean quick-commerce grocer aesthetic optimized for mobile speed and clear combo pricing.',
      '{"navbar":"nav_3","hero":"slider","catalog":"grid"}'::jsonb,
      '{"headingFont":"\"Inter\", system-ui, sans-serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":800,"letterSpacing":"-0.03em"}'::jsonb,
      '{"bg":"#f3faf7","surface":"#ffffff","surfaceAlt":"#dff3eb","text":"#0f2920","muted":"#486b5e","accent":"#059669","accentText":"#ffffff","border":"#c7e5d9","heroBg":"#064e3b","heroText":"#f3faf7","heroBorder":"rgba(255, 255, 255, 0.18)"}'::jsonb,
      '14px', 5),
    ('grocery','charcoal-deli','Gourmet Deli','Matte charcoal and honey gold; nav_2, full, tabs',
      'Elevated dark pantry theme designed for gourmet food stores, imported cheeses and artisan delis.',
      '{"navbar":"nav_2","hero":"full","catalog":"tabs"}'::jsonb,
      '{"headingFont":"Georgia, \"Times New Roman\", serif","bodyFont":"\"Inter\", system-ui, sans-serif","headingTransform":"none","headingWeight":700,"letterSpacing":"-0.015em"}'::jsonb,
      '{"bg":"#151618","surface":"#1e2024","surfaceAlt":"#282b31","text":"#f5f4f0","muted":"#a6a9b0","accent":"#eab308","accentText":"#151618","border":"#32363e","heroBg":"#0c0d0f","heroText":"#f5f4f0","heroBorder":"rgba(234, 179, 8, 0.24)"}'::jsonb,
      '8px', 6)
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

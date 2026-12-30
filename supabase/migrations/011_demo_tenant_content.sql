-- ============================================================================
-- Migration 011: Realistic Seed Content for Read-Only Demo Tenants
--   - demo-bakery (HK Bakery)
--   - demo-gym    (IronFit Gym)
--   - demo-salon  (Lumi Salon)
--
-- Ensures /preview/[category]/[slug] and demo-*.elite.com render REAL
-- PostgreSQL-backed sections identically to paying customer websites.
-- Idempotent: skips inserts when a demo tenant already has content in a table.
-- ============================================================================

-- Update brand/announcement metadata on the 3 demo tenants
update public.tenants
set
  business_name = 'HK Bakery',
  logo_text = 'HK Bakery',
  announcement_text = 'Pre-order custom weekend celebration cakes before 4 PM for same-day pickup.',
  announcement_enabled = true,
  slideshow_interval_sec = 5,
  seo = '{"description":"Small-batch artisan bakery serving fresh sourdough, pastries, and custom celebration cakes."}'::jsonb
where subdomain = 'demo-bakery' and is_demo = true;

update public.tenants
set
  business_name = 'IronFit Gym',
  logo_text = 'IronFit',
  announcement_text = 'New morning strength & conditioning batch starts Monday — book your free trial session.',
  announcement_enabled = true,
  slideshow_interval_sec = 5,
  seo = '{"description":"Strength training, coached HIIT classes, and personal training plans tailored to your goals."}'::jsonb
where subdomain = 'demo-gym' and is_demo = true;

update public.tenants
set
  business_name = 'Lumi Salon',
  logo_text = 'Lumi Salon',
  announcement_text = 'Festive hair & skin glow packages now open for weekend appointments.',
  announcement_enabled = true,
  slideshow_interval_sec = 5,
  seo = '{"description":"Modern unisex salon offering haircuts, colouring, skin rituals, and bridal packages."}'::jsonb
where subdomain = 'demo-salon' and is_demo = true;

-- Branches / Contact / Socials
do $$
declare
  v_bakery uuid;
  v_gym uuid;
  v_salon uuid;
begin
  select id into v_bakery from public.tenants where subdomain = 'demo-bakery' and is_demo = true;
  select id into v_gym from public.tenants where subdomain = 'demo-gym' and is_demo = true;
  select id into v_salon from public.tenants where subdomain = 'demo-salon' and is_demo = true;

  -- BAKERY
  if v_bakery is not null and not exists (select 1 from public.branches where tenant_id = v_bakery) then
    insert into public.branches (tenant_id, name, address, primary_phone, secondary_phone, email, whatsapp_number, hours, order_cutoff_note, map_url, social_links, is_primary, position)
    values (
      v_bakery, 'Main Bakehouse', '42 Gandhi Road, Adyar, Chennai 600020',
      '+91 98765 43210', '+91 44 2441 8800', 'hello@hkbakery.example', '+91 98765 43210',
      'Daily · 7:00 AM – 8:30 PM', 'Same-day custom cake orders close at 4:00 PM',
      'https://maps.google.com/?q=Adyar+Chennai',
      '{"instagram":"https://instagram.com/hkbakery","facebook":"https://facebook.com/hkbakery","youtube":"https://youtube.com/@hkbakery"}'::jsonb,
      true, 0
    );
  end if;

  if v_bakery is not null and not exists (select 1 from public.slides where tenant_id = v_bakery) then
    insert into public.slides (tenant_id, device, eyebrow, title, subtitle, cta_label, gradient, position, enabled) values
      (v_bakery, 'desktop', 'Fresh from the oven', 'Today''s morning bake is ready', 'Warm sourdough loaves, cardamom butter buns, and rich plum cakes made before sunrise.', 'Order Cake', 'linear-gradient(135deg, rgba(124,63,29,0.92), rgba(45,25,15,0.95))', 0, true),
      (v_bakery, 'desktop', 'Custom orders', 'Celebration cakes built to order', 'Birthdays, anniversaries, and weekend gatherings. Choose weight, flavour and eggless options.', 'Custom Cake Order', 'linear-gradient(135deg, rgba(155,58,97,0.9), rgba(66,24,42,0.95))', 1, true);
  end if;

  if v_bakery is not null and not exists (select 1 from public.highlights where tenant_id = v_bakery) then
    insert into public.highlights (tenant_id, title, body, price_tag, active_from, active_to, position, enabled) values
      (v_bakery, 'Warm Country Sourdough', 'Freshly pulled at 8 AM and 3 PM. Naturally leavened 24-hour crust.', '₹280', current_date - 30, current_date + 365, 0, true),
      (v_bakery, 'Eggless Truffle Cake (500g)', 'Rich Belgian dark chocolate ganache sponge ready for same-day pickup.', '₹650', current_date - 30, current_date + 365, 1, true),
      (v_bakery, 'Weekend Pastry Box', '6 assorted croissants, cinnamon rolls and seasonal fruit tarts.', '₹790', current_date - 30, current_date + 365, 2, true);
  end if;

  if v_bakery is not null and not exists (select 1 from public.catalogue_items where tenant_id = v_bakery) then
    insert into public.catalogue_items (tenant_id, category_name, name, price_display, description, badge, attributes, available, position) values
      (v_bakery, 'Breads', 'Country Sourdough', '₹280', '24-hour fermented artisan loaf with a crisp crust.', 'Popular', '{"weight":"600g","dietaryTag":"Veg"}'::jsonb, true, 0),
      (v_bakery, 'Breads', 'Multigrain Sandwich Loaf', '₹160', 'Soft daily loaf packed with oats, flax and sunflower seeds.', null, '{"weight":"450g","dietaryTag":"Veg"}'::jsonb, true, 1),
      (v_bakery, 'Cakes', 'Belgian Truffle Cake', '₹650', 'Layered dark chocolate sponge with silky ganache.', 'Bestseller', '{"weight":"500g","dietaryTag":"Eggless"}'::jsonb, true, 2),
      (v_bakery, 'Cakes', 'Classic Red Velvet', '₹720', 'Moist cocoa sponge finished with tangy cream cheese frosting.', null, '{"weight":"500g","dietaryTag":"Eggless"}'::jsonb, true, 3),
      (v_bakery, 'Pastries', 'Butter Croissant', '₹140', 'Laminated French butter croissant baked golden each morning.', 'Fresh', '{"weight":"1 pc","dietaryTag":"Veg"}'::jsonb, true, 4),
      (v_bakery, 'Pastries', 'Cardamom Cinnamon Roll', '₹160', 'Soft brioche swirl glazed with lightly spiced icing.', null, '{"weight":"1 pc","dietaryTag":"Contains egg"}'::jsonb, true, 5);
  end if;

  if v_bakery is not null and not exists (select 1 from public.schedule_entries where tenant_id = v_bakery) then
    insert into public.schedule_entries (tenant_id, day_or_label, time_range, detail, position) values
      (v_bakery, 'Monday – Saturday', '7:00 AM – 8:30 PM', 'Fresh bread batches at 8 AM & 3 PM', 0),
      (v_bakery, 'Sunday', '8:00 AM – 7:00 PM', 'Weekend pastry boxes & cake pickups', 1),
      (v_bakery, 'Custom cake cut-off', 'Before 4:00 PM', 'Same-day pickup for 500g & 1kg standard flavours', 2);
  end if;

  if v_bakery is not null and not exists (select 1 from public.gallery_items where tenant_id = v_bakery) then
    insert into public.gallery_items (tenant_id, kind, category, title, tint, position) values
      (v_bakery, 'photo', 'Cakes', 'Layered Floral Birthday Cake', '#f7d9c4', 0),
      (v_bakery, 'photo', 'Breads', 'Morning Sourdough Bake', '#e8d5b7', 1),
      (v_bakery, 'photo', 'Pastries', 'Golden Butter Croissants', '#f3e1cc', 2),
      (v_bakery, 'photo', 'Celebrations', 'Two-Tier Wedding Cake', '#f4dce4', 3),
      (v_bakery, 'photo', 'Seasonal', 'Spiced Plum Cake Loaf', '#dec3a5', 4),
      (v_bakery, 'photo', 'Boxes', 'Assorted Gift Box', '#e5d4c0', 5);
  end if;

  if v_bakery is not null and not exists (select 1 from public.about_blocks where tenant_id = v_bakery) then
    insert into public.about_blocks (tenant_id, block_type, content, position) values
      (v_bakery, 'heading', 'Small-batch baking since 2012', 0),
      (v_bakery, 'text', 'Every loaf, pastry, and celebration cake is handmade in our neighbourhood kitchen using real butter, heritage flour, and zero shortcuts.', 1),
      (v_bakery, 'text', 'Order daily favourites at the counter or send us your custom celebration cake idea straight on WhatsApp.', 2);
  end if;

  if v_bakery is not null and not exists (select 1 from public.reviews where tenant_id = v_bakery) then
    insert into public.reviews (tenant_id, source, author, rating, comment, reviewed_at_label, visible) values
      (v_bakery, 'google', 'Priya N.', 5, 'The eggless chocolate truffle cake was a massive hit at my daughter''s birthday. Perfectly moist and not overly sweet.', '2 weeks ago', true),
      (v_bakery, 'google', 'Karthik R.', 5, 'Best sourdough in the neighbourhood. Always warm when I drop in at 8 AM.', '1 month ago', true),
      (v_bakery, 'google', 'Meena S.', 5, 'Easy WhatsApp ordering and they always deliver exactly on time.', '1 month ago', true);
  end if;

  if v_bakery is not null and not exists (select 1 from public.faqs where tenant_id = v_bakery) then
    insert into public.faqs (tenant_id, question, answer, position) values
      (v_bakery, 'Do you make 100% eggless custom cakes?', 'Yes! All our celebration cake flavours are available completely eggless with zero compromise on texture.', 0),
      (v_bakery, 'How early should I order a themed cake?', 'For custom fondant or tiered designs, please send your enquiry at least 2 days in advance. Standard cakes can be picked up the same day if ordered before 4 PM.', 1),
      (v_bakery, 'How do I confirm my order?', 'Submit the custom cake form or tap WhatsApp — we reply with availability and pickup confirmation.', 2);
  end if;

  -- GYM
  if v_gym is not null and not exists (select 1 from public.branches where tenant_id = v_gym) then
    insert into public.branches (tenant_id, name, address, primary_phone, email, whatsapp_number, hours, order_cutoff_note, map_url, social_links, is_primary, position)
    values (
      v_gym, 'IronFit Main Studio', '18 Anna Salai, Teynampet, Chennai 600018',
      '+91 98400 22334', 'coach@ironfit.example', '+91 98400 22334',
      'Mon–Sat · 5:30 AM – 10:00 PM · Sun 7:00 AM – 1:00 PM', 'Walk-in free trials welcome daily',
      'https://maps.google.com/?q=Teynampet+Chennai',
      '{"instagram":"https://instagram.com/ironfitgym","youtube":"https://youtube.com/@ironfitgym"}'::jsonb,
      true, 0
    );
  end if;

  if v_gym is not null and not exists (select 1 from public.slides where tenant_id = v_gym) then
    insert into public.slides (tenant_id, device, eyebrow, title, subtitle, cta_label, gradient, position, enabled) values
      (v_gym, 'desktop', 'Strength & conditioning', 'Train stronger with real coaching', 'Structured strength programs, guided HIIT batches, and certified trainers watching every rep.', 'Book Free Trial', 'linear-gradient(135deg, rgba(225,29,42,0.55), rgba(11,11,12,0.96))', 0, true),
      (v_gym, 'desktop', 'Small-group energy', 'Daily batches built for busy schedules', 'Morning, midday and evening sessions designed for fat loss, strength, and stamina.', 'View Plans', 'linear-gradient(135deg, rgba(34,197,94,0.35), rgba(14,18,23,0.96))', 1, true);
  end if;

  if v_gym is not null and not exists (select 1 from public.highlights where tenant_id = v_gym) then
    insert into public.highlights (tenant_id, title, body, price_tag, active_from, active_to, position, enabled) values
      (v_gym, 'Free 1-Day Trial Pass', 'Try any strength or HIIT batch plus a complimentary body composition check.', 'Free', current_date - 30, current_date + 365, 0, true),
      (v_gym, 'Quarterly Transformation Pack', 'Save on 3 months of unlimited gym access + starter training plan.', 'Save 15%', current_date - 30, current_date + 365, 1, true),
      (v_gym, 'Morning Mobility Batch', 'New 6:30 AM mobility & core session for beginners and desk workers.', 'New batch', current_date - 30, current_date + 365, 2, true);
  end if;

  if v_gym is not null and not exists (select 1 from public.catalogue_items where tenant_id = v_gym) then
    insert into public.catalogue_items (tenant_id, category_name, name, price_display, description, badge, attributes, available, position) values
      (v_gym, 'Memberships', 'Monthly Access', '₹1,800 / mo', 'Full gym floor, cardio zone, and locker room access.', null, '{"cycle":"Monthly"}'::jsonb, true, 0),
      (v_gym, 'Memberships', 'Quarterly Pro', '₹4,800 / 3 mo', 'Includes 2 coach check-ins and custom workout tracking.', 'Popular', '{"cycle":"Quarterly"}'::jsonb, true, 1),
      (v_gym, 'Memberships', 'Annual Member', '₹16,500 / yr', 'Lowest monthly rate plus all group classes included.', 'Best value', '{"cycle":"Yearly"}'::jsonb, true, 2),
      (v_gym, 'Personal Training', '1-on-1 Coaching (12 Sessions)', '₹7,500', 'Dedicated trainer, progressive plan, and nutrition guidance.', null, '{"cycle":"12 sessions"}'::jsonb, true, 3),
      (v_gym, 'Classes', 'HIIT & Conditioning', '₹2,200 / mo', 'High-energy 45-minute group sessions 4 days a week.', null, '{"cycle":"Monthly"}'::jsonb, true, 4),
      (v_gym, 'Wellness', 'Yoga & Mobility', '₹1,900 / mo', 'Guided breathwork, flexibility, and joint recovery classes.', null, '{"cycle":"Monthly"}'::jsonb, true, 5);
  end if;

  if v_gym is not null and not exists (select 1 from public.schedule_entries where tenant_id = v_gym) then
    insert into public.schedule_entries (tenant_id, day_or_label, time_range, detail, position) values
      (v_gym, 'Morning Strength', '6:00 AM – 7:30 AM', 'Mon / Wed / Fri · Barbell & progressive overload', 0),
      (v_gym, 'HIIT Circuit', '7:30 AM – 8:15 AM', 'Tue / Thu / Sat · High-intensity conditioning', 1),
      (v_gym, 'Yoga & Recovery', '9:00 AM – 10:00 AM', 'Daily · Guided mobility & core work', 2),
      (v_gym, 'Evening Strength', '6:30 PM – 8:00 PM', 'Mon – Sat · Coached floor hours', 3);
  end if;

  if v_gym is not null and not exists (select 1 from public.team_members where tenant_id = v_gym) then
    insert into public.team_members (tenant_id, name, role, bio, visible, position) values
      (v_gym, 'Vikram Arjun', 'Head Strength Coach', 'NSCA-certified coach specializing in strength fundamentals and sustainable fat loss.', true, 0),
      (v_gym, 'Ananya Menon', 'HIIT & Mobility Coach', 'Leads energetic group batches and injury-safe mobility programs.', true, 1),
      (v_gym, 'Rohit Verma', 'Personal Trainer', '8+ years helping beginners build confidence and consistent routines.', true, 2);
  end if;

  if v_gym is not null and not exists (select 1 from public.gallery_items where tenant_id = v_gym) then
    insert into public.gallery_items (tenant_id, kind, category, title, tint, position) values
      (v_gym, 'photo', 'Floor', 'Free Weights & Power Racks', '#27272a', 0),
      (v_gym, 'photo', 'Cardio', 'Treadmill & Conditioning Bay', '#1f2937', 1),
      (v_gym, 'photo', 'Classes', 'Morning Group HIIT', '#3b1d1e', 2),
      (v_gym, 'photo', 'Mobility', 'Recovery & Stretch Zone', '#1e293b', 3);
  end if;

  if v_gym is not null and not exists (select 1 from public.about_blocks where tenant_id = v_gym) then
    insert into public.about_blocks (tenant_id, block_type, content, position) values
      (v_gym, 'heading', 'Built for consistency, not quick fixes', 0),
      (v_gym, 'text', 'IronFit combines commercial-grade strength equipment with attentive coaching so whether it is day one or year five, you always know what to train next.', 1);
  end if;

  if v_gym is not null and not exists (select 1 from public.reviews where tenant_id = v_gym) then
    insert into public.reviews (tenant_id, source, author, rating, comment, reviewed_at_label, visible) values
      (v_gym, 'google', 'Suresh K.', 5, 'Clean equipment, great crowd, and coaches actually correct your form instead of ignoring beginners.', '3 weeks ago', true),
      (v_gym, 'google', 'Divya P.', 5, 'The 6 AM batch keeps me consistent. Dropped 6 kg in 3 months safely.', '1 month ago', true);
  end if;

  if v_gym is not null and not exists (select 1 from public.faqs where tenant_id = v_gym) then
    insert into public.faqs (tenant_id, question, answer, position) values
      (v_gym, 'Is the trial session really free?', 'Yes — book a slot below and experience one full coached workout with zero commitment.', 0),
      (v_gym, 'Can I freeze my quarterly or yearly plan?', 'Yes, plans of 3 months or longer can be paused for travel or medical reasons.', 1);
  end if;

  -- SALON
  if v_salon is not null and not exists (select 1 from public.branches where tenant_id = v_salon) then
    insert into public.branches (tenant_id, name, address, primary_phone, email, whatsapp_number, hours, order_cutoff_note, map_url, social_links, is_primary, position)
    values (
      v_salon, 'Lumi Studio', '9 Khader Nawaz Khan Road, Nungambakkam, Chennai',
      '+91 98840 55667', 'bookings@lumisalon.example', '+91 98840 55667',
      'Tue–Sun · 10:00 AM – 8:30 PM (Mon closed)', 'Bridal trials by prior appointment',
      'https://maps.google.com/?q=Nungambakkam+Chennai',
      '{"instagram":"https://instagram.com/lumisalon","facebook":"https://facebook.com/lumisalon"}'::jsonb,
      true, 0
    );
  end if;

  if v_salon is not null and not exists (select 1 from public.slides where tenant_id = v_salon) then
    insert into public.slides (tenant_id, device, eyebrow, title, subtitle, cta_label, gradient, position, enabled) values
      (v_salon, 'desktop', 'Hair, skin & grooming', 'Effortless style crafted for you', 'Precision cuts, dimensional colour, calming facials, and timeless bridal looks.', 'Book Appointment', 'linear-gradient(135deg, rgba(154,59,97,0.85), rgba(35,20,28,0.95))', 0, true),
      (v_salon, 'desktop', 'Bridal season', 'Reserve your bridal consultation', 'Personalized trial sessions with our senior makeup and hair artists.', 'Enquire Now', 'linear-gradient(135deg, rgba(120,90,45,0.88), rgba(18,14,12,0.95))', 1, true);
  end if;

  if v_salon is not null and not exists (select 1 from public.highlights where tenant_id = v_salon) then
    insert into public.highlights (tenant_id, title, body, price_tag, active_from, active_to, position, enabled) values
      (v_salon, 'Weekday Glow Combo', 'Haircut, blow-dry and hydrating express facial Tuesday to Thursday.', '₹1,699', current_date - 30, current_date + 365, 0, true),
      (v_salon, 'Bridal Trial Package', 'Full consultation with hair & makeup trial before your big day.', 'Book slot', current_date - 30, current_date + 365, 1, true),
      (v_salon, 'Keratin Smooth Offer', 'Frizz-control keratin treatment with complimentary sulfate-free mask.', 'Save 20%', current_date - 30, current_date + 365, 2, true);
  end if;

  if v_salon is not null and not exists (select 1 from public.catalogue_items where tenant_id = v_salon) then
    insert into public.catalogue_items (tenant_id, category_name, name, price_display, description, badge, attributes, available, position) values
      (v_salon, 'Hair', 'Precision Haircut & Style', '₹650', 'Consultation, relaxing wash, tailored cut, and blow-dry finish.', 'Popular', '{"duration":"45 min"}'::jsonb, true, 0),
      (v_salon, 'Hair', 'Global Colour / Highlights', '₹3,800', 'Ammonia-free dimensional colour matched to your undertone.', null, '{"duration":"120 min"}'::jsonb, true, 1),
      (v_salon, 'Skin', 'Hydra Glow Facial', '₹2,100', 'Deep cleansing, gentle exfoliation, and intense hydration mask.', 'Bestseller', '{"duration":"60 min"}'::jsonb, true, 2),
      (v_salon, 'Skin', 'De-Tan & Cleanup', '₹950', 'Quick radiance refresh for tired, sun-exposed skin.', null, '{"duration":"35 min"}'::jsonb, true, 3),
      (v_salon, 'Grooming', 'Classic Manicure & Pedicure', '₹1,200', 'Relaxing soak, cuticle care, scrub, massage and polish.', null, '{"duration":"60 min"}'::jsonb, true, 4),
      (v_salon, 'Bridal', 'Bridal Makeup & Draping', '₹14,000', 'HD / airbrush finish, hairstyling, and saree draping.', 'Limited slots', '{"duration":"180 min"}'::jsonb, true, 5);
  end if;

  if v_salon is not null and not exists (select 1 from public.schedule_entries where tenant_id = v_salon) then
    insert into public.schedule_entries (tenant_id, day_or_label, time_range, detail, position) values
      (v_salon, 'Tuesday – Friday', '10:00 AM – 8:30 PM', 'Quiet weekday appointments & combo offers', 0),
      (v_salon, 'Saturday – Sunday', '9:30 AM – 8:30 PM', 'Prior booking recommended for colour & facials', 1),
      (v_salon, 'Monday', 'Closed', 'Studio rest & maintenance day', 2);
  end if;

  if v_salon is not null and not exists (select 1 from public.team_members where tenant_id = v_salon) then
    insert into public.team_members (tenant_id, name, role, bio, visible, position) values
      (v_salon, 'Kavya Nair', 'Creative Director', '10+ years in precision cutting, balayage, and editorial bridal styling.', true, 0),
      (v_salon, 'Neha Sharma', 'Senior Skin Therapist', 'Certified facial specialist focused on gentle barrier-first skincare.', true, 1),
      (v_salon, 'Arjun Rao', 'Senior Hair Stylist', 'Specializes in modern men''s grooming, fades, and textured styling.', true, 2);
  end if;

  if v_salon is not null and not exists (select 1 from public.gallery_items where tenant_id = v_salon) then
    insert into public.gallery_items (tenant_id, kind, category, title, tint, position) values
      (v_salon, 'photo', 'Hair', 'Soft Caramel Balayage', '#e8d5cc', 0),
      (v_salon, 'photo', 'Bridal', 'Classic South Indian Bridal', '#f3d8e0', 1),
      (v_salon, 'photo', 'Studio', 'Minimal Styling Chairs', '#e5e7eb', 2),
      (v_salon, 'photo', 'Skin', 'Calm Treatment Room', '#f0e6e1', 3);
  end if;

  if v_salon is not null and not exists (select 1 from public.about_blocks where tenant_id = v_salon) then
    insert into public.about_blocks (tenant_id, block_type, content, position) values
      (v_salon, 'heading', 'Thoughtful care, unhurried craft', 0),
      (v_salon, 'text', 'We pair salon-grade international products with calm, hygienic treatment rooms so every visit feels like a genuine reset.', 1);
  end if;

  if v_salon is not null and not exists (select 1 from public.reviews where tenant_id = v_salon) then
    insert into public.reviews (tenant_id, source, author, rating, comment, reviewed_at_label, visible) values
      (v_salon, 'google', 'Shruti V.', 5, 'Kavya understood my hair texture instantly. Best haircut I have had in years!', '1 week ago', true),
      (v_salon, 'google', 'Deepa M.', 5, 'Spotless studio and such gentle facial therapists. Loved the weekday combo.', '1 month ago', true);
  end if;

  if v_salon is not null and not exists (select 1 from public.faqs where tenant_id = v_salon) then
    insert into public.faqs (tenant_id, question, answer, position) values
      (v_salon, 'Do I need an appointment in advance?', 'Walk-ins are welcome on weekdays, though booking ahead is strongly recommended for weekends, hair colour, and bridal services.', 0),
      (v_salon, 'Do you offer bridal makeup trials?', 'Yes, we offer dedicated trial consultations so your look is locked in well ahead of the wedding date.', 1);
  end if;
end $$;

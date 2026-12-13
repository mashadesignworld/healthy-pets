-- =====================================================================
-- Healthy Pets seed data. Safe to run more than once (uses ON CONFLICT DO NOTHING).
-- Run AFTER the migrations. No dogs are seeded: the admin adds real listings.
-- =====================================================================

-- ---------- Product categories ----------
insert into public.product_categories (name, slug, description, sort_order) values
  ('Raw Food',            'raw-food',         'Raw meats and bones for pets.',            1),
  ('Treats',              'treats',           'Treats for dogs.',                         2),
  ('Dog Food',            'dog-food',         'Other food for dogs.',                     3),
  ('Accessories',         'accessories',      'Collars, leashes, harnesses, toys, beds, bowls and travel accessories.', 4),
  ('Grooming & Hygiene',  'grooming-hygiene', 'Shampoos, brushes, grooming tools and hygiene products.',               5),
  ('Health & Wellness',   'health-wellness',  'General care and cleaning supplies.',      6)
on conflict (slug) do nothing;

insert into public.product_categories (parent_id, name, slug, sort_order)
select p.id, c.name, c.slug, c.sort_order
from (values
  ('accessories',      'Collars',          'collars',          1),
  ('accessories',      'Leashes',          'leashes',          2),
  ('accessories',      'Harnesses',        'harnesses',        3),
  ('accessories',      'Toys',             'toys',             4),
  ('accessories',      'Dog Beds',         'dog-beds',         5),
  ('accessories',      'Feeding Bowls',    'feeding-bowls',    6),
  ('accessories',      'Travel Accessories','travel-accessories',7),
  ('grooming-hygiene', 'Shampoos',         'shampoos',         1),
  ('grooming-hygiene', 'Brushes & Tools',  'brushes-tools',    2),
  ('grooming-hygiene', 'Dental Care',      'dental-care',      3)
) as c(parent_slug, name, slug, sort_order)
join public.product_categories p on p.slug = c.parent_slug
on conflict (slug) do nothing;

-- ---------- Real Healthy Pets products (from the product labels) ----------
-- Prices are not set (NULL = "Price on request"); availability defaults to "on request".
-- Check pet_types for each product in the admin area before publishing claims about cats.
insert into public.products
  (slug, name, brand, category_id, short_description, storage_instructions, specifications, is_published, is_featured)
select v.slug, v.name, 'Healthy Pets', c.id, v.short_description, 'Store chilled or frozen.',
       '{"Made in": "Kenya", "For": "Animal consumption only"}'::jsonb, true, v.is_featured
from (values
  ('chicken-feet',           'Chicken Feet',             'raw-food', 'Chicken feet.',                  true),
  ('chicken-head',           'Chicken Head',             'raw-food', 'Chicken heads.',                 false),
  ('chicken-liver',          'Chicken Liver',            'raw-food', 'Chicken liver.',                 false),
  ('chicken-pumpkin-treats', 'Chicken & Pumpkin Treats', 'treats',   'Chicken and pumpkin treats.',    true),
  ('chicken-carrot-treats',  'Chicken & Carrot Treats',  'treats',   'Chicken and carrot treats.',     true),
  ('goat-kapuras',           'Goat Kapuras',             'raw-food', 'Goat kapuras.',                  false),
  ('meat-on-bone',           'Meat On Bone',             'raw-food', 'Meat on bone.',                  true),
  ('chicken-chunks',         'Chicken Chunks',           'raw-food', 'Chicken chunks.',                false),
  ('bone-meal',              'Bone Meal',                'raw-food', 'Bone meal.',                     false),
  ('minced-meat',            'Minced Meat',              'raw-food', 'Minced meat.',                   false)
) as v(slug, name, category_slug, short_description, is_featured)
join public.product_categories c on c.slug = v.category_slug
on conflict (slug) do nothing;

-- ---------- Blog categories ----------
insert into public.blog_categories (name, slug, sort_order) values
  ('Dog Nutrition',       'dog-nutrition',       1),
  ('Puppy Care',          'puppy-care',          2),
  ('Dog Grooming',        'dog-grooming',        3),
  ('Dog Training',        'dog-training',        4),
  ('Dog Breeds',          'dog-breeds',          5),
  ('General Dog Health',  'general-dog-health',  6)
on conflict (slug) do nothing;

-- ---------- Grooming and training: DRAFTS (is_published = false) ----------
-- Names come from the project brief. Add real descriptions, inclusions and prices, then publish from the admin area.
insert into public.grooming_services (slug, name, sort_order, is_published) values
  ('basic-bath-and-brush', 'Basic Bath & Brush', 1, false),
  ('full-grooming',        'Full Grooming',      2, false),
  ('puppy-grooming',       'Puppy Grooming',     3, false),
  ('nail-trimming',        'Nail Trimming',      4, false),
  ('ear-cleaning',         'Ear Cleaning',       5, false),
  ('coat-maintenance',     'Coat Maintenance',   6, false)
on conflict (slug) do nothing;

insert into public.training_programmes (slug, name, sort_order, is_published) values
  ('puppy-foundation-training', 'Puppy Foundation Training', 1, false),
  ('basic-obedience',           'Basic Obedience',           2, false),
  ('behaviour-training',        'Behaviour Training',        3, false),
  ('leash-training',            'Leash Training',            4, false),
  ('advanced-obedience',        'Advanced Obedience',        5, false)
on conflict (slug) do nothing;

-- ---------- Site settings (all public business info; admins edit these in the dashboard) ----------
insert into public.site_settings (key, value, description) values
  ('business_name',    '"Healthy Pets"',                                         'Brand name shown across the site'),
  ('tagline',          '"Dogs · Cats · Care"',                                   'Short line under the logo'),
  ('logo_path',        '""',                                                     'Path of the logo in the site-assets bucket (empty = bundled logo)'),
  ('whatsapp_number',  '"254799110004"',                                         'Digits only, with country code. Used by every WhatsApp button'),
  ('phone',            '"0799 110 004"',                                         'Display phone number'),
  ('email',            '""',                                                     'Public contact email'),
  ('address',          '"Eastleigh 1st Avenue, Blessed House, Nairobi"',         'Business address'),
  ('social_links',     '{"facebook":"https://www.facebook.com/healthypets","instagram":"https://www.instagram.com/healthypets","tiktok":"https://www.tiktok.com/@healthypets","youtube":""}'::jsonb, 'Social media URLs (verify these)'),
  ('currency',         '{"code":"KES","locale":"en-KE"}'::jsonb,                 'Currency used for prices'),
  ('business_hours',   '[{"days":"Monday – Friday","time":"8:00 am – 6:00 pm"},{"days":"Saturday","time":"9:00 am – 5:00 pm"},{"days":"Sunday","time":"Closed"}]'::jsonb, 'Placeholder hours: update them')
on conflict (key) do nothing;

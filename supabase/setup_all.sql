-- =====================================================================
-- Healthy Pets, migration 1: enums, profiles, role helpers
-- =====================================================================

-- ---------- Enums ----------
create type public.user_role           as enum ('customer', 'editor', 'admin');
create type public.dog_gender          as enum ('male', 'female');
create type public.dog_availability    as enum ('available', 'reserved', 'sold', 'unavailable');
create type public.dog_listing_type    as enum ('sale', 'adoption');
create type public.product_availability as enum ('in_stock', 'low_stock', 'out_of_stock', 'on_request');
create type public.pet_type            as enum ('dog', 'cat');
create type public.post_status         as enum ('draft', 'published');
create type public.enquiry_type        as enum ('contact', 'newsletter');
create type public.enquiry_status      as enum ('new', 'read', 'handled');

-- ---------- Shared trigger: keep updated_at current ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------- Profiles (one per auth user) ----------
-- Everybody who signs up gets role 'customer', which grants NO admin access.
-- Staff are promoted manually (see supabase/README.md).
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text check (full_name is null or length(full_name) <= 120),
  role        public.user_role not null default 'customer',
  avatar_path text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------- Role helpers (security definer so policies can call them without recursion) ----------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.role = 'admin' from public.profiles p where p.id = auth.uid()), false);
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select p.role in ('editor', 'admin') from public.profiles p where p.id = auth.uid()), false);
$$;

-- ---------- Create a profile automatically for every new auth user ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(left(new.raw_user_meta_data ->> 'full_name', 120), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Only admins may change roles ----------
-- auth.uid() is null when running in the SQL editor / migrations, which is how the first admin is created.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'Only an admin can change a user role' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();
-- =====================================================================
-- Healthy Pets, migration 2: breeders, dogs, products
-- Image rows store a storage PATH (not a URL). The public URL is built from the bucket + path.
-- Path convention: "<parent id>/<random-name>.<ext>" inside the bucket.
-- =====================================================================

-- ---------- Breeders ----------
create table public.breeders (
  id                 uuid primary key default gen_random_uuid(),
  name               text not null check (length(btrim(name)) between 1 and 120),
  location           text check (location is null or length(location) <= 160),
  description        text check (description is null or length(description) <= 4000),
  -- Verification is ADMIN-ONLY and must be backed by written notes (what was checked, when, how).
  is_verified        boolean not null default false,
  verified_at        timestamptz,
  verification_notes text,
  is_active          boolean not null default true,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint breeders_verified_has_date  check (not is_verified or verified_at is not null),
  constraint breeders_verified_has_notes check (not is_verified or length(btrim(coalesce(verification_notes, ''))) > 0)
);

create or replace function public.guard_breeder_verification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' and new.is_verified then
      raise exception 'Only an admin can mark a breeder as verified' using errcode = '42501';
    elsif tg_op = 'UPDATE' and new.is_verified is distinct from old.is_verified then
      raise exception 'Only an admin can change breeder verification' using errcode = '42501';
    end if;
  end if;

  if new.is_verified then
    new.verified_at := coalesce(new.verified_at, now());
  else
    new.verified_at := null;
  end if;
  return new;
end;
$$;

create trigger breeders_guard_verification
  before insert or update on public.breeders
  for each row execute function public.guard_breeder_verification();

-- Private contact details live in their own table so they can never leak through public reads.
create table public.breeder_contacts (
  breeder_id     uuid primary key references public.breeders (id) on delete cascade,
  phone          text check (phone is null or length(phone) <= 40),
  email          text check (email is null or length(email) <= 254),
  address        text,
  internal_notes text,
  updated_at     timestamptz not null default now()
);

-- ---------- Dogs ----------
create table public.dogs (
  id                      uuid primary key default gen_random_uuid(),
  slug                    text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 120),
  name                    text not null check (length(btrim(name)) between 1 and 80),
  breed                   text not null check (length(btrim(breed)) between 1 and 80),
  gender                  public.dog_gender not null,
  date_of_birth           date not null check (date_of_birth > date '1995-01-01'),
  listing_type            public.dog_listing_type not null default 'sale',
  availability            public.dog_availability not null default 'available',
  price_kes               numeric(12, 2) check (price_kes is null or price_kes >= 0),
  location                text check (location is null or length(location) <= 160),
  temperament             text check (temperament is null or length(temperament) <= 1000),
  description             text check (description is null or length(description) <= 8000),

  -- Health claims: only shown when documented, and a documented claim MUST carry details.
  vaccination_documented  boolean not null default false,
  vaccination_details     text,
  health_check_documented boolean not null default false,
  health_check_details    text,

  breeder_id              uuid references public.breeders (id) on delete set null,
  is_featured             boolean not null default false,
  is_published            boolean not null default false,
  created_by              uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  constraint dogs_vaccination_needs_details
    check (not vaccination_documented or length(btrim(coalesce(vaccination_details, ''))) > 0),
  constraint dogs_health_check_needs_details
    check (not health_check_documented or length(btrim(coalesce(health_check_details, ''))) > 0)
);

create index dogs_published_idx    on public.dogs (is_published, availability);
create index dogs_breed_idx        on public.dogs (breed);
create index dogs_gender_idx       on public.dogs (gender);
create index dogs_location_idx     on public.dogs (location);
create index dogs_price_idx        on public.dogs (price_kes);
create index dogs_dob_idx          on public.dogs (date_of_birth);
create index dogs_featured_idx     on public.dogs (created_at desc) where is_featured and is_published;
create index dogs_breeder_idx      on public.dogs (breeder_id);

create table public.dog_images (
  id           uuid primary key default gen_random_uuid(),
  dog_id       uuid not null references public.dogs (id) on delete cascade,
  storage_path text not null,
  alt_text     text check (alt_text is null or length(alt_text) <= 200),
  sort_order   integer not null default 0,
  is_primary   boolean not null default false,
  created_at   timestamptz not null default now()
);
create index dog_images_dog_idx on public.dog_images (dog_id, sort_order);
create unique index dog_images_one_primary on public.dog_images (dog_id) where is_primary;

-- ---------- Product categories ----------
create table public.product_categories (
  id          uuid primary key default gen_random_uuid(),
  parent_id   uuid references public.product_categories (id) on delete set null,
  name        text not null check (length(btrim(name)) between 1 and 80),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  image_path  text,
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint product_categories_not_own_parent check (parent_id is distinct from id)
);
create index product_categories_parent_idx on public.product_categories (parent_id, sort_order);

-- ---------- Products ----------
create table public.products (
  id                   uuid primary key default gen_random_uuid(),
  sku                  text unique check (sku is null or length(btrim(sku)) > 0),
  slug                 text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 120),
  name                 text not null check (length(btrim(name)) between 1 and 160),
  brand                text check (brand is null or length(brand) <= 80),
  category_id          uuid references public.product_categories (id) on delete set null,
  pet_types            public.pet_type[] not null default array['dog']::public.pet_type[]
                         check (cardinality(pet_types) >= 1),
  short_description    text check (short_description is null or length(short_description) <= 300),
  description          text check (description is null or length(description) <= 8000),
  specifications       jsonb not null default '{}'::jsonb check (jsonb_typeof(specifications) = 'object'),
  storage_instructions text check (storage_instructions is null or length(storage_instructions) <= 300),
  -- NULL price means "price on request".
  price_kes            numeric(12, 2) check (price_kes is null or price_kes >= 0),
  availability         public.product_availability not null default 'on_request',
  stock_quantity       integer check (stock_quantity is null or stock_quantity >= 0),
  is_featured          boolean not null default false,
  is_published         boolean not null default false,
  created_by           uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index products_category_idx   on public.products (category_id);
create index products_brand_idx      on public.products (brand);
create index products_price_idx      on public.products (price_kes);
create index products_published_idx  on public.products (is_published, availability);
create index products_newest_idx     on public.products (created_at desc) where is_published;
create index products_featured_idx   on public.products (created_at desc) where is_featured and is_published;
create index products_pet_types_idx  on public.products using gin (pet_types);

create table public.product_images (
  id           uuid primary key default gen_random_uuid(),
  product_id   uuid not null references public.products (id) on delete cascade,
  storage_path text not null,
  alt_text     text check (alt_text is null or length(alt_text) <= 200),
  sort_order   integer not null default 0,
  is_primary   boolean not null default false,
  created_at   timestamptz not null default now()
);
create index product_images_product_idx on public.product_images (product_id, sort_order);
create unique index product_images_one_primary on public.product_images (product_id) where is_primary;

create table public.product_variants (
  id           uuid primary key default gen_random_uuid(),
  product_id   uuid not null references public.products (id) on delete cascade,
  name         text not null check (length(btrim(name)) between 1 and 80),   -- e.g. "1kg", "Large"
  sku          text unique check (sku is null or length(btrim(sku)) > 0),
  price_kes    numeric(12, 2) check (price_kes is null or price_kes >= 0),
  availability public.product_availability not null default 'on_request',
  sort_order   integer not null default 0,
  is_active    boolean not null default true,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (product_id, name)
);
create index product_variants_product_idx on public.product_variants (product_id, sort_order);

-- ---------- "Make this the main photo" helpers (two statements: the partial unique index forbids two primaries) ----------
create or replace function public.set_primary_dog_image(p_image_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare v_dog uuid;
begin
  select dog_id into v_dog from public.dog_images where id = p_image_id;
  if v_dog is null then raise exception 'Image not found'; end if;
  update public.dog_images set is_primary = false where dog_id = v_dog and is_primary;
  update public.dog_images set is_primary = true  where id = p_image_id;
end;
$$;

create or replace function public.set_primary_product_image(p_image_id uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare v_product uuid;
begin
  select product_id into v_product from public.product_images where id = p_image_id;
  if v_product is null then raise exception 'Image not found'; end if;
  update public.product_images set is_primary = false where product_id = v_product and is_primary;
  update public.product_images set is_primary = true  where id = p_image_id;
end;
$$;

-- ---------- updated_at triggers ----------
do $$
declare t text;
begin
  foreach t in array array['breeders', 'breeder_contacts', 'dogs', 'product_categories', 'products', 'product_variants'] loop
    execute format('create trigger %1$s_set_updated_at before update on public.%1$I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;
-- =====================================================================
-- Healthy Pets, migration 3: services, training, blog, settings, enquiries
-- =====================================================================

-- ---------- Grooming ----------
create table public.grooming_services (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name             text not null check (length(btrim(name)) between 1 and 120),
  description      text check (description is null or length(description) <= 4000),
  inclusions       text[] not null default '{}',
  price_kes        numeric(12, 2) check (price_kes is null or price_kes >= 0),
  price_note       text check (price_note is null or length(price_note) <= 80),   -- e.g. "from", "per session"
  duration_minutes integer check (duration_minutes is null or duration_minutes > 0),
  image_path       text,
  is_available     boolean not null default true,    -- currently taking enquiries
  is_published     boolean not null default false,   -- visible on the site
  sort_order       integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index grooming_services_listing_idx on public.grooming_services (is_published, sort_order);

-- ---------- Trainers & training ----------
create table public.trainers (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (length(btrim(name)) between 1 and 120),
  role_title  text check (role_title is null or length(role_title) <= 120),
  bio         text check (bio is null or length(bio) <= 4000),
  photo_path  text,
  specialties text[] not null default '{}',
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.training_programmes (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name           text not null check (length(btrim(name)) between 1 and 120),
  description    text check (description is null or length(description) <= 4000),
  level          text check (level is null or level in ('beginner', 'intermediate', 'advanced', 'all')),
  duration_weeks integer check (duration_weeks is null or duration_weeks > 0),
  sessions_count integer check (sessions_count is null or sessions_count > 0),
  benefits       text[] not null default '{}',
  price_kes      numeric(12, 2) check (price_kes is null or price_kes >= 0),
  price_note     text check (price_note is null or length(price_note) <= 80),
  image_path     text,
  trainer_id     uuid references public.trainers (id) on delete set null,
  is_available   boolean not null default true,
  is_published   boolean not null default false,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index training_programmes_listing_idx on public.training_programmes (is_published, sort_order);
create index training_programmes_trainer_idx on public.training_programmes (trainer_id);

-- ---------- Blog ----------
create table public.blog_categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (length(btrim(name)) between 1 and 80),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.blog_posts (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 140),
  title            text not null check (length(btrim(title)) between 1 and 200),
  excerpt          text check (excerpt is null or length(excerpt) <= 400),
  content          text not null default '',          -- Markdown
  cover_image_path text,
  cover_image_alt  text check (cover_image_alt is null or length(cover_image_alt) <= 200),
  category_id      uuid references public.blog_categories (id) on delete set null,
  author_id        uuid references public.profiles (id) on delete set null default auth.uid(),
  author_name      text check (author_name is null or length(author_name) <= 120),
  status           public.post_status not null default 'draft',
  published_at     timestamptz,
  is_featured      boolean not null default false,
  seo_title        text check (seo_title is null or length(seo_title) <= 70),
  seo_description  text check (seo_description is null or length(seo_description) <= 200),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint blog_posts_published_has_date check (status <> 'published' or published_at is not null)
);
create index blog_posts_listing_idx  on public.blog_posts (status, published_at desc);
create index blog_posts_category_idx on public.blog_posts (category_id);
create index blog_posts_featured_idx on public.blog_posts (published_at desc) where is_featured and status = 'published';

-- Publishing stamps published_at; un-publishing keeps the original date out of the way.
create or replace function public.stamp_blog_published_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end;
$$;

create trigger blog_posts_stamp_published_at
  before insert or update on public.blog_posts
  for each row execute function public.stamp_blog_published_at();

-- ---------- Site settings (key / JSON value). Everything here is public business info. ----------
create table public.site_settings (
  key         text primary key check (key ~ '^[a-z0-9_]+$'),
  value       jsonb not null,
  description text,
  updated_at  timestamptz not null default now(),
  updated_by  uuid references public.profiles (id) on delete set null
);

create or replace function public.stamp_setting_editor()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

create trigger site_settings_stamp
  before insert or update on public.site_settings
  for each row execute function public.stamp_setting_editor();

-- ---------- Contact form + newsletter ----------
create table public.contact_enquiries (
  id         uuid primary key default gen_random_uuid(),
  type       public.enquiry_type not null default 'contact',
  name       text check (name is null or length(name) <= 120),
  email      text check (email is null or (length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  phone      text check (phone is null or length(phone) <= 40),
  subject    text check (subject is null or length(subject) <= 200),
  message    text check (message is null or length(message) <= 5000),
  status     public.enquiry_status not null default 'new',
  created_at timestamptz not null default now(),
  constraint contact_enquiries_contact_fields
    check (type <> 'contact' or (name is not null and email is not null and message is not null and length(btrim(message)) > 0)),
  constraint contact_enquiries_newsletter_fields
    check (type <> 'newsletter' or email is not null)
);
create index contact_enquiries_inbox_idx on public.contact_enquiries (status, created_at desc);
-- One newsletter sign-up per email address.
create unique index contact_enquiries_newsletter_email_key
  on public.contact_enquiries (lower(email)) where type = 'newsletter';

-- ---------- updated_at triggers ----------
do $$
declare t text;
begin
  foreach t in array array['grooming_services', 'trainers', 'training_programmes', 'blog_categories', 'blog_posts'] loop
    execute format('create trigger %1$s_set_updated_at before update on public.%1$I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;
-- =====================================================================
-- Healthy Pets, migration 4: Row Level Security
--   * Visitors (anon) can READ published content only.
--   * Staff (editor, admin) can manage the catalogue and content.
--   * Admin only: site settings, roles, breeder verification.
--   * Visitors can INSERT contact / newsletter enquiries and nothing else.
-- (select ...) wrappers let Postgres evaluate the role check once per query.
-- =====================================================================

alter table public.profiles            enable row level security;
alter table public.breeders            enable row level security;
alter table public.breeder_contacts    enable row level security;
alter table public.dogs                enable row level security;
alter table public.dog_images          enable row level security;
alter table public.product_categories  enable row level security;
alter table public.products            enable row level security;
alter table public.product_images      enable row level security;
alter table public.product_variants    enable row level security;
alter table public.grooming_services   enable row level security;
alter table public.trainers            enable row level security;
alter table public.training_programmes enable row level security;
alter table public.blog_categories     enable row level security;
alter table public.blog_posts          enable row level security;
alter table public.site_settings       enable row level security;
alter table public.contact_enquiries   enable row level security;

-- ---------- Profiles ----------
create policy "Users read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "Admins read all profiles" on public.profiles
  for select to authenticated using ((select public.is_admin()));
create policy "Users update own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "Admins update any profile" on public.profiles
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
-- (role changes by non-admins are additionally blocked by the profiles_protect_role trigger)

-- ---------- Staff manage everything in the catalogue and content tables ----------
do $$
declare t text;
begin
  foreach t in array array[
    'breeders', 'breeder_contacts', 'dogs', 'dog_images',
    'product_categories', 'products', 'product_images', 'product_variants',
    'grooming_services', 'trainers', 'training_programmes',
    'blog_categories', 'blog_posts'
  ] loop
    execute format(
      'create policy "Staff manage %1$s" on public.%1$I for all to authenticated using ((select public.is_staff())) with check ((select public.is_staff()))',
      t);
  end loop;
end $$;

-- ---------- Public read access ----------
create policy "Public reads active breeders" on public.breeders
  for select to anon, authenticated using (is_active);

-- breeder_contacts: no public policy, so contact details are never exposed.

create policy "Public reads published dogs" on public.dogs
  for select to anon, authenticated using (is_published);

-- Child rows: visible exactly when the parent is visible (the parent's own RLS applies inside the EXISTS).
create policy "Public reads images of visible dogs" on public.dog_images
  for select to anon, authenticated
  using (exists (select 1 from public.dogs d where d.id = dog_images.dog_id));

create policy "Public reads active categories" on public.product_categories
  for select to anon, authenticated using (is_active);

create policy "Public reads published products" on public.products
  for select to anon, authenticated using (is_published);

create policy "Public reads images of visible products" on public.product_images
  for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_images.product_id));

create policy "Public reads active variants of visible products" on public.product_variants
  for select to anon, authenticated
  using (is_active and exists (select 1 from public.products p where p.id = product_variants.product_id));

create policy "Public reads published grooming services" on public.grooming_services
  for select to anon, authenticated using (is_published);

create policy "Public reads active trainers" on public.trainers
  for select to anon, authenticated using (is_active);

create policy "Public reads published training programmes" on public.training_programmes
  for select to anon, authenticated using (is_published);

create policy "Public reads blog categories" on public.blog_categories
  for select to anon, authenticated using (true);

create policy "Public reads published posts" on public.blog_posts
  for select to anon, authenticated using (status = 'published' and published_at <= now());

-- ---------- Site settings: public read, admin write ----------
create policy "Public reads site settings" on public.site_settings
  for select to anon, authenticated using (true);
create policy "Admins manage site settings" on public.site_settings
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ---------- Enquiries: anyone can submit, only staff can read ----------
create policy "Anyone can submit an enquiry" on public.contact_enquiries
  for insert to anon, authenticated with check (status = 'new');
create policy "Staff read enquiries" on public.contact_enquiries
  for select to authenticated using ((select public.is_staff()));
create policy "Staff update enquiries" on public.contact_enquiries
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "Staff delete enquiries" on public.contact_enquiries
  for delete to authenticated using ((select public.is_staff()));

-- ---------- Defence in depth: table privileges (RLS is still the main gate) ----------
revoke insert, update, delete, truncate, references, trigger on all tables in schema public from anon;
revoke all on public.contact_enquiries from anon, authenticated;
grant insert on public.contact_enquiries to anon, authenticated;
grant select, update, delete on public.contact_enquiries to authenticated;
-- the profile row is created by a trigger, never by clients
revoke insert on public.profiles from authenticated;
-- private tables are not even selectable by logged-out visitors
revoke select on public.profiles, public.breeder_contacts from anon;
-- =====================================================================
-- Healthy Pets, migration 5: image storage
-- Buckets are PUBLIC for reading (so <img> URLs work) but only staff can upload, replace or delete.
-- Limits: 5 MB per file, images only.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('dog-images',     'dog-images',     true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('blog-images',    'blog-images',    true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('team-images',    'team-images',    true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('site-assets',    'site-assets',    true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml'])
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Public buckets serve files by URL without a policy; these policies control who may list / write.
create policy "Staff list site images" on storage.objects
  for select to authenticated
  using (bucket_id in ('dog-images', 'product-images', 'blog-images', 'team-images', 'site-assets') and (select public.is_staff()));

create policy "Staff upload site images" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('dog-images', 'product-images', 'blog-images', 'team-images', 'site-assets') and (select public.is_staff()));

create policy "Staff replace site images" on storage.objects
  for update to authenticated
  using (bucket_id in ('dog-images', 'product-images', 'blog-images', 'team-images', 'site-assets') and (select public.is_staff()))
  with check (bucket_id in ('dog-images', 'product-images', 'blog-images', 'team-images', 'site-assets') and (select public.is_staff()));

create policy "Staff delete site images" on storage.objects
  for delete to authenticated
  using (bucket_id in ('dog-images', 'product-images', 'blog-images', 'team-images', 'site-assets') and (select public.is_staff()));
-- =====================================================================
-- Healthy Pets, migration 6: fast "contains" search (ILIKE '%text%') using trigram indexes
-- =====================================================================
create extension if not exists pg_trgm with schema extensions;

create index dogs_name_trgm       on public.dogs       using gin (name  extensions.gin_trgm_ops);
create index dogs_breed_trgm      on public.dogs       using gin (breed extensions.gin_trgm_ops);
create index products_name_trgm   on public.products   using gin (name  extensions.gin_trgm_ops);
create index products_brand_trgm  on public.products   using gin (brand extensions.gin_trgm_ops);
create index blog_posts_title_trgm on public.blog_posts using gin (title extensions.gin_trgm_ops);
-- =====================================================================
-- Healthy Pets, migration 7: keep internal breeder verification notes private
-- Row Level Security works per row, not per column, so logged-out visitors could otherwise
-- read `verification_notes` through the API. Column privileges close that gap.
-- (Staff are logged in, so they keep full access.)
-- =====================================================================
revoke select on public.breeders from anon;
grant select (id, name, location, description, is_verified, verified_at, is_active, created_at, updated_at)
  on public.breeders to anon;
-- ===== SEED DATA =====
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

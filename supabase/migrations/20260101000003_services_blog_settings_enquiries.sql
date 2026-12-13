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

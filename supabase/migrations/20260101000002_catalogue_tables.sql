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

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

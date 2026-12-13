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

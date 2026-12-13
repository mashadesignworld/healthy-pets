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

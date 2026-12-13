-- =====================================================================
-- Healthy Pets, migration 6: fast "contains" search (ILIKE '%text%') using trigram indexes
-- =====================================================================
create extension if not exists pg_trgm with schema extensions;

create index dogs_name_trgm       on public.dogs       using gin (name  extensions.gin_trgm_ops);
create index dogs_breed_trgm      on public.dogs       using gin (breed extensions.gin_trgm_ops);
create index products_name_trgm   on public.products   using gin (name  extensions.gin_trgm_ops);
create index products_brand_trgm  on public.products   using gin (brand extensions.gin_trgm_ops);
create index blog_posts_title_trgm on public.blog_posts using gin (title extensions.gin_trgm_ops);

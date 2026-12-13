# Healthy Pets: Supabase setup (Phase 2)

Everything the website needs on the database side is in this folder:

| File | What it is |
|---|---|
| `migrations/*.sql` | The database, in order: roles, tables, security rules, image storage, search indexes |
| `seed.sql` | Starting data: categories, your 10 real products, blog categories, site settings, draft grooming/training entries |
| `setup_all.sql` | Migrations + seed joined into ONE file, for pasting into the Supabase SQL editor |
| `tests/permissions_test.py` | The automated checks I ran (44 passed) |

## 1. Create the project
1. Go to supabase.com, sign in, **New project**.
2. Pick a strong database password (save it somewhere safe) and the region closest to your customers (Cape Town is the nearest African option).
3. Wait about two minutes while it is created.

## 2. Copy the keys into `.env.local`
In Supabase: **Project Settings → API**. Copy:
- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon / public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

The anon key is safe in the browser because the security rules in the database protect the data.
**Never** put the `service_role` key in any file that is part of the website.

## 3. Create the tables (run once)
1. In Supabase open **SQL Editor → New query**.
2. Open `supabase/setup_all.sql` in VS Code, copy everything, paste it into the editor and press **Run**.
3. You should see "Success". Check **Table Editor**: `products` has 10 rows, `product_categories` has 16.

Run it **once**. Running it twice gives "already exists" errors. If you ever need to start over, make a fresh project.

*(Using the Supabase CLI instead? `npx supabase link`, then `npx supabase db push`, then run `seed.sql` in the SQL editor.)*

## 4. Turn off public sign-ups
Only you and your staff will log in, so close the door:
**Authentication → Sign In / Providers** (or "Sign In / Up") → turn **off** "Allow new users to sign up".

## 5. Create the first admin
1. **Authentication → Users → Add user → Create new user.** Enter your email and a strong password, and tick "Auto confirm user".
2. **SQL Editor**, run this with your email:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'you@example.com');
```

To add a staff member who can manage dogs, products, services and blog but NOT settings or roles, create their user the same way and use `role = 'editor'`.

## 6. Check the image storage
Open **Storage**. You should see five buckets: `dog-images`, `product-images`, `blog-images`, `team-images`, `site-assets`. Each accepts images up to 5 MB.

## 7. (Optional) Upload your product label images
The project holds your label artwork in `public/images/products/`. To put them in Supabase as each product's main photo:
1. Add `SUPABASE_SERVICE_ROLE_KEY` to `.env.local` (Project Settings → API → service_role). Keep it on your computer only.
2. Run `npm run db:upload-product-images`.

You will replace these with real product photos later through the admin area.

## Who can do what

| | Visitor | Customer login | Editor | Admin |
|---|---|---|---|---|
| See published dogs, products, services, posts | Yes | Yes | Yes | Yes |
| See drafts / unpublished items | No | No | Yes | Yes |
| Add, edit, delete dogs, products, services, posts, breeders | No | No | Yes | Yes |
| Upload / delete images | No | No | Yes | Yes |
| Read breeder phone & email | No | No | Yes | Yes |
| Send a contact message / subscribe | Yes | Yes | Yes | Yes |
| Read the enquiries inbox | No | No | Yes | Yes |
| Mark a breeder as **verified** | No | No | No | Yes |
| Edit site settings, change user roles | No | No | No | Yes |

## How the admin area will add a dog or product (Phase 4)
1. Insert the row (`dogs` / `products`) with `is_published = false`.
2. Upload each photo to the bucket at `<row id>/<random>.jpg` (helper: `buildImagePath` in `lib/supabase/storage.ts`).
3. Insert a `dog_images` / `product_images` row with that path.
4. Call `set_primary_dog_image(image_id)` / `set_primary_product_image(image_id)` to choose the main photo.
5. Flip `is_published` to true.

## Rules built into the database
- **Prices:** an empty price means "Price on request". Negative prices are rejected.
- **Health claims on dogs:** `vaccination_documented` and `health_check_documented` can only be switched on if the matching *details* are filled in. The website must show "vaccinated" or "health checked" only when these are true.
- **Breeder verification:** admin only, and it needs written verification notes. The date is stamped automatically.
- **Breeder contact details** are in a separate staff-only table, so they cannot leak through public pages.
- **Newsletter:** one sign-up per email address (a repeat is quietly accepted).
- **Web addresses (slugs)** must be lowercase letters, numbers and hyphens.
- **Grooming and training** entries from the seed are saved as **drafts**. Fill in real details and prices, then publish them.
- **Product `pet_types`** defaults to dog only. Set cats on the products where that is correct.

## Changing the database later
Never edit a migration that has already been run. Add a new file in `migrations/` with a later timestamp, for example `20260201000001_add_something.sql`, and run it.

## Notes
- Free Supabase projects can pause after a period of inactivity; resume from the dashboard. Consider a paid plan before launch, and check the backup options.
- The website still reads its contact details from `lib/config/site.ts`. In Phase 3 it will read them from the `site_settings` table, with the file as a fallback.

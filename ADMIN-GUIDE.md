# Healthy Pets: admin guide

Sign in at **/admin** (for example `http://localhost:3000/admin`). Use the email and password of a staff user.

## Roles
| Role | Can do |
|---|---|
| **Editor** | Add, edit, publish and delete dogs, products and breeders. Upload photos. |
| **Admin** | Everything an editor can, plus verify breeders (and, in the next update, site settings and users). |

A person who is not an editor or admin can sign in to Supabase but cannot open the admin area.

### Adding a staff member
1. Supabase → **Authentication → Users → Add user → Create new user** (tick *Auto Confirm User*).
2. **SQL Editor**, with their email:
```sql
update public.profiles set role = 'editor'   -- or 'admin'
where id = (select id from auth.users where email = 'staff@example.com');
```

## Adding a dog
1. **Dogs → Add a dog.** Fill in name, breed, gender and date of birth (estimate it if you only know the age).
2. Leave **Price** empty to show "Price on request".
3. Tick the **health documentation** boxes only if you hold the paperwork, and describe it. The website will not call a dog vaccinated or health-checked otherwise.
4. Click **Create dog**. You land on the dog's page, where you can **Add photos**.
5. When it is ready, tick **Published** and **Save changes**. Unpublished dogs are drafts that visitors cannot see.

## Adding a product
1. **Products → Add a product.** Choose a category, who it is suitable for, and a price (or leave empty for "Price on request").
2. Click **Create product**, then add photos and (optionally) sizes under **Sizes and options**.
3. Tick **Published** and save.
4. In the products list you can switch **Draft / Published** with one click.

## Photos
- Click **Add photos** and choose one or several images from your phone or computer. They are resized automatically.
- The **Main** photo is shown first. Use **Make main**, the arrows to reorder, and the box under each photo to describe it (this helps accessibility and search engines).
- Up to 12 photos per dog or product.

## Breeders
**Breeders → Add a breeder.** Phone, email and notes are private (staff only). Only an **admin** can mark a breeder **Verified**, and must write what was checked. The website shows "Verified" only then.

## If something does not work
- *"Your session has expired"*: sign in again.
- *Photo upload fails*: check you are signed in as an editor or admin, and the photo is a JPG, PNG, WebP or AVIF.
- *"That web address (slug) is already used"*: change the Web address field, or leave it blank to get one automatically.
- *A change does not appear on the website straight away*: pages refresh within about a minute.

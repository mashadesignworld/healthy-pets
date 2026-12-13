# Healthy Pets – Phase 1: Foundation

Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Supabase · Lucide

## Run locally
```bash
npm install
cp .env.example .env.local     # then edit values
npm run dev                    # http://localhost:3000
```

## What to change first
| What | Where |
|---|---|
| Brand name, contact details, hours, socials | `lib/config/site.ts` |
| WhatsApp number (single source of truth) | `NEXT_PUBLIC_WHATSAPP_NUMBER` in `.env.local` (digits only, with country code) |
| Navigation and footer links | `lib/config/navigation.ts` |
| Colours, fonts, shadows | `app/globals.css` (`@theme` block). Palette is sampled from the logo: `brand` deep green, `accent` leaf green, `mint` pale green, `ink` dark green-black |
| Logo | replace `public/images/logo.png` |
| Hero photo | drop a wide photo at `public/images/hero-dogs.jpg` |

## WhatsApp enquiries
`lib/whatsapp/index.ts` builds `wa.me` links and the contextual messages (product, dog, grooming, training, general, enquiry list).
Use `<WhatsAppButton message={messages.product("Royal Canin Adult")} />` anywhere; never write a number or URL by hand.

## Phase 1 contents
- Design tokens, Poppins / Inter / Caveat fonts
- Announcement bar, sticky header with dropdowns, search, enquiry-list badge, mobile drawer
- Footer with newsletter form (React Hook Form + Zod, posts to `/api/newsletter`)
- Floating WhatsApp button, reusable `WhatsAppButton`, `Container`, `Logo`, button styles
- Hero section from the mockup
- Supabase browser/server clients (anon key only)
- Placeholder pages for every route, so all nav links resolve (replaced in later phases)

## Notes
- The newsletter endpoint stores sign-ups in `contact_enquiries` (created in Phase 2). Until Supabase is configured it responds with a clear "not available yet" error.
- `SUPABASE_SERVICE_ROLE_KEY` is deliberately not used yet. Never prefix it with `NEXT_PUBLIC_`.

## Homepage photos (all optional)
Drop files at these paths inside `public/`. Until a file exists, a branded placeholder shows.

| Path | Used for |
|---|---|
| `images/hero-dogs.jpg` | Hero background (wide; dogs on the right) |
| `images/categories/dogs.jpg`, `dog-food.jpg`, `accessories.jpg`, `grooming.jpg`, `training.jpg` | The five category cards (4:3) |
| `images/products/*.png` | Product cards (square, transparent or white background). Filenames are in `lib/data/home.ts` |
| `images/dogs/*.jpg` | Featured dog cards (4:3) |
| `images/why-choose.jpg` | "Why choose us" split section |
| `images/testimonials/*.jpg` | Reviewer avatars (square) |
| `images/blog/*.jpg` | Blog teaser covers (16:10) |

Homepage text and sample data live in `lib/data/home.ts`. All sample products, dogs, reviews and articles are labelled as demonstration content and are replaced by Supabase data in Phase 3.

## Healthy Pets specifics
- Contact details (phone 0799 110 004, Eastleigh 1st Avenue, Blessed House, @healthypets) come from the product labels and are set in `lib/config/site.ts`.
- The WhatsApp number defaults to 254799110004 (the label phone number). Override with `NEXT_PUBLIC_WHATSAPP_NUMBER`.
- Product photos: the product cards currently show the label artwork from Products.pdf (`public/images/products/*.jpg`). Replace each file with a real product photo (same filename) when available.
- Prices are not set; cards show "Price on request". Add them in `lib/data/home.ts` until Phase 3 moves products to the database.
- Verify the social links in `lib/config/site.ts` (they were built from the @healthypets handle).

## Phase 2: Database
The Supabase database (tables, security rules, image storage, seed data) lives in `supabase/`. Follow `supabase/README.md`.
Helpers: `types/database.ts` (row types), `lib/supabase/storage.ts` (bucket names, image URLs, upload paths).

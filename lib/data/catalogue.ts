import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { BUCKETS, publicImageUrl } from "@/lib/supabase/storage";
import { formatAge } from "@/lib/utils/age";
import type { CardDog, CardProduct, GalleryImage } from "@/types/catalogue";
import type { Breeder, Dog, Product, ProductCategory, ProductVariant } from "@/types/database";

export const PAGE_SIZE = 12;

/* ------------------------------------------------------------------ helpers */

type ImgRow = { storage_path: string; alt_text: string | null; is_primary?: boolean; sort_order?: number };

function orderedImages(images: ImgRow[] | null | undefined): ImgRow[] {
  return [...(images ?? [])].sort(
    (a, b) => Number(b.is_primary ?? false) - Number(a.is_primary ?? false) || (a.sort_order ?? 0) - (b.sort_order ?? 0),
  );
}

// Products from the original seed have label artwork in /public/images/products until real photos are uploaded.
const LOCAL_LABEL_SLUGS = new Set([
  "chicken-feet", "chicken-head", "chicken-liver", "chicken-pumpkin-treats", "chicken-carrot-treats",
  "goat-kapuras", "meat-on-bone", "chicken-chunks", "bone-meal", "minced-meat",
]);

function productGallery(slug: string, name: string, images: ImgRow[] | null | undefined): GalleryImage[] {
  const fromDb = orderedImages(images)
    .map((i) => ({ url: publicImageUrl(BUCKETS.products, i.storage_path), alt: i.alt_text ?? name }))
    .filter((i): i is GalleryImage => Boolean(i.url));
  if (fromDb.length) return fromDb;
  return LOCAL_LABEL_SLUGS.has(slug) ? [{ url: `/images/products/${slug}.jpg`, alt: name }] : [];
}

function dogGallery(name: string, breed: string, images: ImgRow[] | null | undefined): GalleryImage[] {
  return orderedImages(images)
    .map((i) => ({ url: publicImageUrl(BUCKETS.dogs, i.storage_path), alt: i.alt_text ?? `${breed} named ${name}` }))
    .filter((i): i is GalleryImage => Boolean(i.url));
}

/** Keep search text from breaking PostgREST filter syntax. */
function cleanTerm(q?: string): string | undefined {
  const t = q?.replace(/[%,()*\\:"']/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  return t || undefined;
}

/* ------------------------------------------------------------------ categories & brands */

export type CategoryRow = Pick<ProductCategory, "id" | "parent_id" | "name" | "slug" | "sort_order">;

export const getCategories = cache(async (): Promise<CategoryRow[]> => {
  const { data, error } = await createPublicClient()
    .from("product_categories")
    .select("id, parent_id, name, slug, sort_order")
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw error;
  return (data ?? []) as CategoryRow[];
});

function categoryIds(slugs: string[], cats: CategoryRow[]): string[] {
  const roots = cats.filter((c) => slugs.includes(c.slug)).map((c) => c.id);
  const children = cats.filter((c) => c.parent_id && roots.includes(c.parent_id)).map((c) => c.id);
  return [...roots, ...children];
}

export async function getBrands(): Promise<string[]> {
  const { data, error } = await createPublicClient().from("products").select("brand").eq("is_published", true).not("brand", "is", null);
  if (error) throw error;
  return [...new Set((data ?? []).map((r: { brand: string }) => r.brand))].sort((a, b) => a.localeCompare(b));
}

/* ------------------------------------------------------------------ products */

const PRODUCT_CARD_SELECT =
  "id, slug, name, brand, price_kes, availability, category_id, product_categories(name, slug), product_images(storage_path, alt_text, is_primary, sort_order)";

type ProductCardRow = Pick<Product, "id" | "slug" | "name" | "brand" | "price_kes" | "availability"> & {
  product_categories: { name: string; slug: string } | null;
  product_images: ImgRow[] | null;
};

function toCardProduct(r: ProductCardRow): CardProduct {
  const first = productGallery(r.slug, r.name, r.product_images)[0];
  return {
    id: r.id, slug: r.slug, name: r.name, brand: r.brand, category: r.product_categories?.name ?? null,
    price: r.price_kes === null ? null : Number(r.price_kes), availability: r.availability,
    imageUrl: first?.url, imageAlt: first?.alt,
  };
}

export type ProductSort = "newest" | "price-asc" | "price-desc" | "name";
export const PRODUCT_SORTS: readonly ProductSort[] = ["newest", "price-asc", "price-desc", "name"];

export type ProductQuery = {
  q?: string;
  category?: string;
  /** Restrict to several top-level categories (used by the Dog Food page). */
  categoryGroup?: string[];
  brand?: string;
  min?: number;
  max?: number;
  sort?: ProductSort;
  page?: number;
};

export async function getProducts(query: ProductQuery = {}): Promise<{ items: CardProduct[]; total: number; page: number; totalPages: number }> {
  const sb = createPublicClient();
  const page = Math.max(1, query.page ?? 1);
  const empty = { items: [], total: 0, page, totalPages: 1 };

  let req = sb.from("products").select(PRODUCT_CARD_SELECT, { count: "exact" }).eq("is_published", true);

  const slugs = query.category ? [query.category] : query.categoryGroup ?? [];
  if (slugs.length) {
    const ids = categoryIds(slugs, await getCategories());
    if (!ids.length) return empty;
    req = req.in("category_id", ids);
  }
  if (query.brand) req = req.eq("brand", query.brand);
  if (query.min !== undefined) req = req.gte("price_kes", query.min);
  if (query.max !== undefined) req = req.lte("price_kes", query.max);
  const term = cleanTerm(query.q);
  if (term) req = req.or(`name.ilike.%${term}%,brand.ilike.%${term}%`);

  switch (query.sort) {
    case "price-asc":  req = req.order("price_kes", { ascending: true, nullsFirst: false }); break;
    case "price-desc": req = req.order("price_kes", { ascending: false, nullsFirst: false }); break;
    case "name":       req = req.order("name"); break;
    default:           req = req.order("created_at", { ascending: false });
  }
  req = req.order("name");

  const from = (page - 1) * PAGE_SIZE;
  const { data, count, error } = await req.range(from, from + PAGE_SIZE - 1);
  if (error) {
    // Asking for a page past the end returns an error; treat it as an empty page.
    if (error.code === "PGRST103") return { ...empty, totalPages: 1 };
    throw error;
  }
  const total = count ?? 0;
  return { items: ((data ?? []) as unknown as ProductCardRow[]).map(toCardProduct), total, page, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getFeaturedProducts(limit = 8): Promise<CardProduct[]> {
  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_CARD_SELECT)
    .eq("is_published", true)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return ((data ?? []) as unknown as ProductCardRow[]).map(toCardProduct);
}

export type ProductDetail = Product & {
  category: { name: string; slug: string } | null;
  variants: Pick<ProductVariant, "id" | "name" | "price_kes" | "availability">[];
  gallery: GalleryImage[];
};

export const getProductBySlug = cache(async (slug: string): Promise<ProductDetail | null> => {
  const { data, error } = await createPublicClient()
    .from("products")
    .select(
      "*, product_categories(name, slug), product_images(storage_path, alt_text, is_primary, sort_order), product_variants(id, name, price_kes, availability, sort_order, is_active)",
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const row = data as unknown as Product & {
    product_categories: { name: string; slug: string } | null;
    product_images: ImgRow[] | null;
    product_variants: (ProductVariant & { sort_order: number })[] | null;
  };
  const { product_categories, product_images, product_variants, ...product } = row;
  return {
    ...(product as Product),
    price_kes: product.price_kes === null ? null : Number(product.price_kes),
    category: product_categories,
    gallery: productGallery(product.slug, product.name, product_images),
    variants: [...(product_variants ?? [])]
      .filter((v) => v.is_active)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((v) => ({ id: v.id, name: v.name, price_kes: v.price_kes === null ? null : Number(v.price_kes), availability: v.availability })),
  };
});

export async function getRelatedProducts(product: { id: string; category_id: string | null }, limit = 4): Promise<CardProduct[]> {
  if (!product.category_id) return [];
  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_CARD_SELECT)
    .eq("is_published", true)
    .eq("category_id", product.category_id)
    .neq("id", product.id)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return ((data ?? []) as unknown as ProductCardRow[]).map(toCardProduct);
}

/* ------------------------------------------------------------------ dogs */

const DOG_CARD_SELECT =
  "id, slug, name, breed, gender, date_of_birth, listing_type, availability, price_kes, location, vaccination_documented, dog_images(storage_path, alt_text, is_primary, sort_order)";

type DogCardRow = Pick<Dog, "id" | "slug" | "name" | "breed" | "gender" | "date_of_birth" | "listing_type" | "availability" | "price_kes" | "location" | "vaccination_documented"> & {
  dog_images: ImgRow[] | null;
};

function toCardDog(r: DogCardRow): CardDog {
  const first = dogGallery(r.name, r.breed, r.dog_images)[0];
  return {
    id: r.id, slug: r.slug, name: r.name, breed: r.breed, gender: r.gender, ageLabel: formatAge(r.date_of_birth),
    location: r.location, price: r.price_kes === null ? null : Number(r.price_kes), listingType: r.listing_type,
    availability: r.availability, imageUrl: first?.url, imageAlt: first?.alt, vaccinationDocumented: r.vaccination_documented,
  };
}

export const DOG_AGES = ["puppy", "adult", "senior"] as const;
export type DogAgeGroup = (typeof DOG_AGES)[number];

export type DogQuery = {
  q?: string; breed?: string; age?: DogAgeGroup; gender?: "male" | "female"; location?: string;
  availability?: Dog["availability"]; type?: Dog["listing_type"]; min?: number; max?: number; page?: number;
};

const yearsAgo = (n: number) => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - n);
  return d.toISOString().slice(0, 10);
};

export async function getDogs(query: DogQuery = {}): Promise<{ items: CardDog[]; total: number; page: number; totalPages: number }> {
  const page = Math.max(1, query.page ?? 1);
  let req = createPublicClient().from("dogs").select(DOG_CARD_SELECT, { count: "exact" }).eq("is_published", true);

  if (query.breed) req = req.eq("breed", query.breed);
  if (query.gender) req = req.eq("gender", query.gender);
  if (query.location) req = req.eq("location", query.location);
  if (query.availability) req = req.eq("availability", query.availability);
  if (query.type) req = req.eq("listing_type", query.type);
  if (query.min !== undefined) req = req.gte("price_kes", query.min);
  if (query.max !== undefined) req = req.lte("price_kes", query.max);
  if (query.age === "puppy") req = req.gte("date_of_birth", yearsAgo(1));
  if (query.age === "adult") req = req.lt("date_of_birth", yearsAgo(1)).gte("date_of_birth", yearsAgo(7));
  if (query.age === "senior") req = req.lt("date_of_birth", yearsAgo(7));
  const term = cleanTerm(query.q);
  if (term) req = req.or(`name.ilike.%${term}%,breed.ilike.%${term}%`);

  const from = (page - 1) * PAGE_SIZE;
  const { data, count, error } = await req
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);
  if (error) {
    if (error.code === "PGRST103") return { items: [], total: count ?? 0, page, totalPages: 1 };
    throw error;
  }
  const total = count ?? 0;
  return { items: ((data ?? []) as unknown as DogCardRow[]).map(toCardDog), total, page, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getFeaturedDogs(limit = 4): Promise<CardDog[]> {
  const { data, error } = await createPublicClient()
    .from("dogs")
    .select(DOG_CARD_SELECT)
    .eq("is_published", true)
    .eq("availability", "available")
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return ((data ?? []) as unknown as DogCardRow[]).map(toCardDog);
}

export async function getDogFilterOptions(): Promise<{ breeds: string[]; locations: string[] }> {
  const { data, error } = await createPublicClient().from("dogs").select("breed, location").eq("is_published", true);
  if (error) throw error;
  const rows = (data ?? []) as { breed: string; location: string | null }[];
  const uniq = (xs: (string | null)[]) => [...new Set(xs.filter((x): x is string => Boolean(x)))].sort((a, b) => a.localeCompare(b));
  return { breeds: uniq(rows.map((r) => r.breed)), locations: uniq(rows.map((r) => r.location)) };
}

export type DogDetail = Dog & {
  ageLabel: string;
  gallery: GalleryImage[];
  breeder: Pick<Breeder, "id" | "name" | "location" | "is_verified" | "verified_at"> | null;
};

export const getDogBySlug = cache(async (slug: string): Promise<DogDetail | null> => {
  const { data, error } = await createPublicClient()
    .from("dogs")
    // Breeder columns are listed explicitly: verification_notes is private.
    .select("*, dog_images(storage_path, alt_text, is_primary, sort_order), breeders(id, name, location, is_verified, verified_at)")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const row = data as unknown as Dog & { dog_images: ImgRow[] | null; breeders: DogDetail["breeder"] };
  const { dog_images, breeders, ...dog } = row;
  return {
    ...(dog as Dog),
    price_kes: dog.price_kes === null ? null : Number(dog.price_kes),
    ageLabel: formatAge(dog.date_of_birth),
    gallery: dogGallery(dog.name, dog.breed, dog_images),
    breeder: breeders,
  };
});

export async function getRelatedDogs(dog: { id: string; breed: string }, limit = 4): Promise<CardDog[]> {
  const { data, error } = await createPublicClient()
    .from("dogs")
    .select(DOG_CARD_SELECT)
    .eq("is_published", true)
    .eq("breed", dog.breed)
    .neq("id", dog.id)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return ((data ?? []) as unknown as DogCardRow[]).map(toCardDog);
}

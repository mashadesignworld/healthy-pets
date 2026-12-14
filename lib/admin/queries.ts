import type { SupabaseClient } from "@supabase/supabase-js";
import { BUCKETS, publicImageUrl } from "@/lib/supabase/storage";
import type { Breeder, Dog, Product, ProductCategory, ProductVariant } from "@/types/database";

export const ADMIN_PAGE_SIZE = 20;
const clean = (q?: string) => q?.replace(/[%,()*\\:"']/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) || undefined;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: string) => UUID.test(v);

type Img = { id: string; storage_path: string; alt_text: string | null; is_primary: boolean; sort_order: number };
export type AdminImage = { id: string; path: string; url: string; alt: string; isPrimary: boolean };

export function toAdminImages(rows: Img[] | null, bucket: (typeof BUCKETS)[keyof typeof BUCKETS]): AdminImage[] {
  return [...(rows ?? [])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((i) => ({ id: i.id, path: i.storage_path, url: publicImageUrl(bucket, i.storage_path) ?? "", alt: i.alt_text ?? "", isPrimary: i.is_primary }));
}

/* ---------------- dashboard ---------------- */
export async function getDashboardStats(sb: SupabaseClient) {
  const count = async (table: string, filter?: (q: any) => any) => {
    let q = sb.from(table).select("id", { count: "exact", head: true });
    if (filter) q = filter(q);
    const { count: c } = await q;
    return c ?? 0;
  };
  const [dogs, availableDogs, draftDogs, products, draftProducts, categories, grooming, training, posts, newEnquiries] = await Promise.all([
    count("dogs"),
    count("dogs", (q) => q.eq("is_published", true).eq("availability", "available")),
    count("dogs", (q) => q.eq("is_published", false)),
    count("products"),
    count("products", (q) => q.eq("is_published", false)),
    count("product_categories"),
    count("grooming_services"),
    count("training_programmes"),
    count("blog_posts"),
    count("contact_enquiries", (q) => q.eq("status", "new")),
  ]);
  return { dogs, availableDogs, draftDogs, products, draftProducts, categories, grooming, training, posts, newEnquiries };
}

/* ---------------- dogs ---------------- */
export type AdminDogRow = Pick<Dog, "id" | "slug" | "name" | "breed" | "gender" | "availability" | "is_published" | "is_featured" | "listing_type" | "price_kes"> & { thumb?: string };

export async function listDogs(sb: SupabaseClient, f: { q?: string; status?: "published" | "draft"; page: number }) {
  let req = sb.from("dogs")
    .select("id, slug, name, breed, gender, availability, is_published, is_featured, listing_type, price_kes, dog_images(storage_path, is_primary, sort_order)", { count: "exact" });
  if (f.status === "published") req = req.eq("is_published", true);
  if (f.status === "draft") req = req.eq("is_published", false);
  const term = clean(f.q);
  if (term) req = req.or(`name.ilike.%${term}%,breed.ilike.%${term}%`);
  const from = (f.page - 1) * ADMIN_PAGE_SIZE;
  const { data, count, error } = await req.order("created_at", { ascending: false }).range(from, from + ADMIN_PAGE_SIZE - 1);
  if (error) throw error;
  const rows = ((data ?? []) as any[]).map((r) => {
    const imgs = [...(r.dog_images ?? [])].sort((a: any, b: any) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order);
    const { dog_images, ...rest } = r;
    return { ...rest, price_kes: r.price_kes === null ? null : Number(r.price_kes), thumb: publicImageUrl(BUCKETS.dogs, imgs[0]?.storage_path) } as AdminDogRow;
  });
  return { rows, total: count ?? 0, totalPages: Math.max(1, Math.ceil((count ?? 0) / ADMIN_PAGE_SIZE)) };
}

export async function getDogForEdit(sb: SupabaseClient, id: string) {
  const { data, error } = await sb.from("dogs").select("*, dog_images(id, storage_path, alt_text, is_primary, sort_order)").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const { dog_images, ...dog } = data as Dog & { dog_images: Img[] };
  return { dog: { ...dog, price_kes: dog.price_kes === null ? null : Number(dog.price_kes) } as Dog, images: toAdminImages(dog_images, BUCKETS.dogs) };
}

/* ---------------- products ---------------- */
export type AdminProductRow = Pick<Product, "id" | "slug" | "name" | "brand" | "availability" | "is_published" | "is_featured" | "price_kes"> & { category?: string; thumb?: string };

export async function listProducts(sb: SupabaseClient, f: { q?: string; status?: "published" | "draft"; category?: string; page: number }) {
  let req = sb.from("products")
    .select("id, slug, name, brand, availability, is_published, is_featured, price_kes, category_id, product_categories(name), product_images(storage_path, is_primary, sort_order)", { count: "exact" });
  if (f.status === "published") req = req.eq("is_published", true);
  if (f.status === "draft") req = req.eq("is_published", false);
  if (f.category && isUuid(f.category)) req = req.eq("category_id", f.category);
  const term = clean(f.q);
  if (term) req = req.or(`name.ilike.%${term}%,brand.ilike.%${term}%,sku.ilike.%${term}%`);
  const from = (f.page - 1) * ADMIN_PAGE_SIZE;
  const { data, count, error } = await req.order("created_at", { ascending: false }).range(from, from + ADMIN_PAGE_SIZE - 1);
  if (error) throw error;
  const rows = ((data ?? []) as any[]).map((r) => {
    const imgs = [...(r.product_images ?? [])].sort((a: any, b: any) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order);
    const { product_images, product_categories, category_id, ...rest } = r;
    return { ...rest, price_kes: r.price_kes === null ? null : Number(r.price_kes), category: product_categories?.name, thumb: publicImageUrl(BUCKETS.products, imgs[0]?.storage_path) } as AdminProductRow;
  });
  return { rows, total: count ?? 0, totalPages: Math.max(1, Math.ceil((count ?? 0) / ADMIN_PAGE_SIZE)) };
}

export async function getProductForEdit(sb: SupabaseClient, id: string) {
  const { data, error } = await sb.from("products")
    .select("*, product_images(id, storage_path, alt_text, is_primary, sort_order), product_variants(*)").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const { product_images, product_variants, ...product } = data as Product & { product_images: Img[]; product_variants: ProductVariant[] };
  return {
    product: { ...product, price_kes: product.price_kes === null ? null : Number(product.price_kes) } as Product,
    images: toAdminImages(product_images, BUCKETS.products),
    variants: [...product_variants].sort((a, b) => a.sort_order - b.sort_order).map((v) => ({ ...v, price_kes: v.price_kes === null ? null : Number(v.price_kes) })),
  };
}

export async function listCategories(sb: SupabaseClient): Promise<Pick<ProductCategory, "id" | "parent_id" | "name" | "slug">[]> {
  const { data, error } = await sb.from("product_categories").select("id, parent_id, name, slug").order("sort_order");
  if (error) throw error;
  return data ?? [];
}

/* ---------------- breeders ---------------- */
export async function listBreeders(sb: SupabaseClient) {
  const { data, error } = await sb.from("breeders").select("id, name, location, is_verified, is_active, dogs(id)").order("name");
  if (error) throw error;
  return ((data ?? []) as any[]).map((b) => ({ id: b.id as string, name: b.name as string, location: b.location as string | null, is_verified: b.is_verified as boolean, is_active: b.is_active as boolean, dogCount: (b.dogs ?? []).length as number }));
}

export async function listBreederOptions(sb: SupabaseClient): Promise<{ id: string; name: string }[]> {
  const { data, error } = await sb.from("breeders").select("id, name").eq("is_active", true).order("name");
  if (error) throw error;
  return data ?? [];
}

export async function getBreederForEdit(sb: SupabaseClient, id: string) {
  const { data, error } = await sb.from("breeders").select("*, breeder_contacts(*)").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const { breeder_contacts, ...breeder } = data as Breeder & { breeder_contacts: { phone: string | null; email: string | null; address: string | null; internal_notes: string | null } | null };
  return { breeder: breeder as Breeder, contact: breeder_contacts };
}

import type { SupabaseClient } from "@supabase/supabase-js";
import { BUCKETS, publicImageUrl } from "@/lib/supabase/storage";
import type { BlogCategory, BlogPost, ContactEnquiry, GroomingService, ProductCategory, Trainer, TrainingProgramme } from "@/types/database";
import { ADMIN_PAGE_SIZE } from "./queries";

const clean = (q?: string) => q?.replace(/[%,()*\\:"']/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) || undefined;
const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const bucketUrl = (b: (typeof BUCKETS)[keyof typeof BUCKETS], p: string | null) => publicImageUrl(b, p);

/* ---------------- grooming ---------------- */
export async function listGrooming(sb: SupabaseClient) {
  const { data, error } = await sb.from("grooming_services").select("*").order("sort_order").order("name");
  if (error) throw error;
  return ((data ?? []) as GroomingService[]).map((g) => ({ ...g, price_kes: num(g.price_kes) }));
}
export async function getGroomingForEdit(sb: SupabaseClient, id: string) {
  const { data, error } = await sb.from("grooming_services").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const g = data as GroomingService;
  return { service: { ...g, price_kes: num(g.price_kes) } as GroomingService, imageUrl: bucketUrl(BUCKETS.site, g.image_path) };
}

/* ---------------- training ---------------- */
export async function listProgrammes(sb: SupabaseClient) {
  const { data, error } = await sb.from("training_programmes").select("*, trainers(name)").order("sort_order").order("name");
  if (error) throw error;
  return ((data ?? []) as (TrainingProgramme & { trainers: { name: string } | null })[]).map((p) => ({ ...p, price_kes: num(p.price_kes), trainerName: p.trainers?.name }));
}
export async function getProgrammeForEdit(sb: SupabaseClient, id: string) {
  const { data, error } = await sb.from("training_programmes").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const p = data as TrainingProgramme;
  return { programme: { ...p, price_kes: num(p.price_kes) } as TrainingProgramme, imageUrl: bucketUrl(BUCKETS.site, p.image_path) };
}
export async function listTrainerOptions(sb: SupabaseClient): Promise<{ id: string; name: string }[]> {
  const { data, error } = await sb.from("trainers").select("id, name").eq("is_active", true).order("name");
  if (error) throw error;
  return data ?? [];
}

/* ---------------- trainers ---------------- */
export async function listTrainers(sb: SupabaseClient) {
  const { data, error } = await sb.from("trainers").select("*").order("sort_order").order("name");
  if (error) throw error;
  return ((data ?? []) as Trainer[]).map((t) => ({ ...t, photoUrl: bucketUrl(BUCKETS.team, t.photo_path) }));
}
export async function getTrainerForEdit(sb: SupabaseClient, id: string) {
  const { data, error } = await sb.from("trainers").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const t = data as Trainer;
  return { trainer: t, photoUrl: bucketUrl(BUCKETS.team, t.photo_path) };
}

/* ---------------- blog ---------------- */
export async function listPosts(sb: SupabaseClient, f: { q?: string; status?: "draft" | "published"; page: number }) {
  let req = sb.from("blog_posts").select("id, slug, title, status, published_at, is_featured, blog_categories(name)", { count: "exact" });
  if (f.status) req = req.eq("status", f.status);
  const term = clean(f.q);
  if (term) req = req.ilike("title", `%${term}%`);
  const from = (f.page - 1) * ADMIN_PAGE_SIZE;
  const { data, count, error } = await req.order("created_at", { ascending: false }).range(from, from + ADMIN_PAGE_SIZE - 1);
  if (error) throw error;
  const rows = ((data ?? []) as any[]).map((r) => ({ id: r.id as string, slug: r.slug as string, title: r.title as string, status: r.status as "draft" | "published", published_at: r.published_at as string | null, is_featured: r.is_featured as boolean, category: (r.blog_categories?.name as string | undefined) }));
  return { rows, total: count ?? 0, totalPages: Math.max(1, Math.ceil((count ?? 0) / ADMIN_PAGE_SIZE)) };
}
export async function getPostForEdit(sb: SupabaseClient, id: string) {
  const { data, error } = await sb.from("blog_posts").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const p = data as BlogPost;
  return { post: p, coverUrl: bucketUrl(BUCKETS.blog, p.cover_image_path) };
}
export async function listBlogCategoriesAdmin(sb: SupabaseClient) {
  const { data, error } = await sb.from("blog_categories").select("*, blog_posts(id)").order("sort_order").order("name");
  if (error) throw error;
  return ((data ?? []) as (BlogCategory & { blog_posts: { id: string }[] })[]).map(({ blog_posts, ...c }) => ({ ...c, postCount: blog_posts.length }));
}

/* ---------------- product categories ---------------- */
export async function listProductCategoriesAdmin(sb: SupabaseClient) {
  const { data, error } = await sb.from("product_categories").select("*, products(id)").order("sort_order").order("name");
  if (error) throw error;
  return ((data ?? []) as (ProductCategory & { products: { id: string }[] })[]).map(({ products, ...c }) => ({ ...c, productCount: products.length }));
}

/* ---------------- messages ---------------- */
export async function listEnquiries(sb: SupabaseClient, f: { status?: "new" | "read" | "handled"; type?: "contact" | "newsletter"; page: number }) {
  let req = sb.from("contact_enquiries").select("id, type, name, email, phone, subject, message, status, created_at", { count: "exact" });
  if (f.status) req = req.eq("status", f.status);
  if (f.type) req = req.eq("type", f.type);
  const from = (f.page - 1) * ADMIN_PAGE_SIZE;
  const { data, count, error } = await req.order("created_at", { ascending: false }).range(from, from + ADMIN_PAGE_SIZE - 1);
  if (error) throw error;
  return { rows: (data ?? []) as ContactEnquiry[], total: count ?? 0, totalPages: Math.max(1, Math.ceil((count ?? 0) / ADMIN_PAGE_SIZE)) };
}
export async function getEnquiry(sb: SupabaseClient, id: string): Promise<ContactEnquiry | null> {
  const { data, error } = await sb.from("contact_enquiries").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return (data as ContactEnquiry | null) ?? null;
}
export async function countNewEnquiries(sb: SupabaseClient): Promise<number> {
  const { count } = await sb.from("contact_enquiries").select("id", { count: "exact", head: true }).eq("status", "new").eq("type", "contact");
  return count ?? 0;
}
export async function listNewsletterEmails(sb: SupabaseClient): Promise<{ email: string; created_at: string }[]> {
  const { data, error } = await sb.from("contact_enquiries").select("email, created_at").eq("type", "newsletter").order("created_at", { ascending: false }).limit(10000);
  if (error) throw error;
  return (data ?? []).filter((r): r is { email: string; created_at: string } => Boolean(r.email));
}

export async function latestEnquiries(sb: SupabaseClient, limit = 5) {
  const { data, error } = await sb.from("contact_enquiries").select("id, name, subject, message, status, created_at").eq("type", "contact").order("created_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return (data ?? []) as Pick<ContactEnquiry, "id" | "name" | "subject" | "message" | "status" | "created_at">[];
}

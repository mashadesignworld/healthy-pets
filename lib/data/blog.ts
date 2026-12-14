import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { BUCKETS, publicImageUrl } from "@/lib/supabase/storage";
import type { CardPost } from "@/types/catalogue";
import type { BlogCategory, BlogPost } from "@/types/database";

export const BLOG_PAGE_SIZE = 9;

const POST_CARD_SELECT = "id, slug, title, excerpt, cover_image_path, cover_image_alt, published_at, author_name, blog_categories(name, slug)";

type PostCardRow = Pick<BlogPost, "id" | "slug" | "title" | "excerpt" | "cover_image_path" | "cover_image_alt" | "published_at" | "author_name"> & {
  blog_categories: { name: string; slug: string } | null;
};

const toCard = (r: PostCardRow): CardPost => ({
  id: r.id, slug: r.slug, title: r.title, excerpt: r.excerpt, category: r.blog_categories,
  imageUrl: publicImageUrl(BUCKETS.blog, r.cover_image_path), imageAlt: r.cover_image_alt ?? r.title,
  publishedAt: r.published_at ?? undefined, authorName: r.author_name,
});

const clean = (q?: string) => q?.replace(/[%,()*\\:"']/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) || undefined;

export const getBlogCategories = cache(async (): Promise<Pick<BlogCategory, "id" | "name" | "slug">[]> => {
  const { data, error } = await createPublicClient().from("blog_categories").select("id, name, slug").order("sort_order");
  if (error) throw error;
  return data ?? [];
});

export async function getPosts(query: { q?: string; category?: string; page?: number } = {}): Promise<{ items: CardPost[]; total: number; page: number; totalPages: number }> {
  const sb = createPublicClient();
  const page = Math.max(1, query.page ?? 1);
  let req = sb.from("blog_posts").select(POST_CARD_SELECT, { count: "exact" }).eq("status", "published");

  if (query.category) {
    const cats = await getBlogCategories();
    const id = cats.find((c) => c.slug === query.category)?.id;
    if (!id) return { items: [], total: 0, page, totalPages: 1 };
    req = req.eq("category_id", id);
  }
  const term = clean(query.q);
  if (term) req = req.or(`title.ilike.%${term}%,excerpt.ilike.%${term}%`);

  const from = (page - 1) * BLOG_PAGE_SIZE;
  const { data, count, error } = await req.order("published_at", { ascending: false }).range(from, from + BLOG_PAGE_SIZE - 1);
  if (error) {
    if (error.code === "PGRST103") return { items: [], total: count ?? 0, page, totalPages: 1 };
    throw error;
  }
  const total = count ?? 0;
  return { items: ((data ?? []) as unknown as PostCardRow[]).map(toCard), total, page, totalPages: Math.max(1, Math.ceil(total / BLOG_PAGE_SIZE)) };
}

export async function getFeaturedPost(): Promise<CardPost | null> {
  const { data, error } = await createPublicClient()
    .from("blog_posts").select(POST_CARD_SELECT).eq("status", "published").eq("is_featured", true)
    .order("published_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw error;
  return data ? toCard(data as unknown as PostCardRow) : null;
}

export async function getLatestPosts(limit = 3): Promise<CardPost[]> {
  const { data, error } = await createPublicClient()
    .from("blog_posts").select(POST_CARD_SELECT).eq("status", "published").order("published_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return ((data ?? []) as unknown as PostCardRow[]).map(toCard);
}

export type PostDetail = BlogPost & { category: { name: string; slug: string } | null; imageUrl?: string };

export const getPostBySlug = cache(async (slug: string): Promise<PostDetail | null> => {
  const { data, error } = await createPublicClient()
    .from("blog_posts").select("*, blog_categories(name, slug)").eq("slug", slug).eq("status", "published").maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const { blog_categories, ...post } = data as unknown as BlogPost & { blog_categories: { name: string; slug: string } | null };
  return { ...post, category: blog_categories, imageUrl: publicImageUrl(BUCKETS.blog, post.cover_image_path) };
});

export async function getRelatedPosts(post: { id: string; category_id: string | null }, limit = 3): Promise<CardPost[]> {
  if (!post.category_id) return [];
  const { data, error } = await createPublicClient()
    .from("blog_posts").select(POST_CARD_SELECT).eq("status", "published").eq("category_id", post.category_id).neq("id", post.id)
    .order("published_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return ((data ?? []) as unknown as PostCardRow[]).map(toCard);
}

import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url.replace(/\/$/, "");
  const staticPaths = ["", "/dogs", "/dog-food", "/shop", "/grooming", "/training", "/about", "/blog", "/contact", "/faqs", "/delivery", "/privacy", "/terms"];
  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({ url: `${base}${p}`, changeFrequency: p === "" ? "weekly" : "monthly", priority: p === "" ? 1 : 0.7 }));

  if (!isSupabaseConfigured()) return entries;
  try {
    const sb = createPublicClient();
    const [products, dogs, posts] = await Promise.all([
      sb.from("products").select("slug, updated_at").eq("is_published", true),
      sb.from("dogs").select("slug, updated_at").eq("is_published", true),
      sb.from("blog_posts").select("slug, updated_at").eq("status", "published"),
    ]);
    for (const p of (posts.data ?? []) as { slug: string; updated_at: string }[])
      entries.push({ url: `${base}/blog/${p.slug}`, lastModified: p.updated_at, changeFrequency: "monthly", priority: 0.5 });
    for (const p of (products.data ?? []) as { slug: string; updated_at: string }[])
      entries.push({ url: `${base}/shop/${p.slug}`, lastModified: p.updated_at, changeFrequency: "weekly", priority: 0.6 });
    for (const d of (dogs.data ?? []) as { slug: string; updated_at: string }[])
      entries.push({ url: `${base}/dogs/${d.slug}`, lastModified: d.updated_at, changeFrequency: "weekly", priority: 0.6 });
  } catch {
    /* sitemap still works with the static pages */
  }
  return entries;
}

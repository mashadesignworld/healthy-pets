import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getLatestPosts } from "@/lib/data/blog";
import { blogCategories, samplePosts } from "@/lib/data/home";
import { safe } from "@/lib/data/safe";
import type { CardPost } from "@/types/catalogue";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { buttonStyles } from "@/components/shared/buttonStyles";
import { PostCard } from "@/components/blog/PostCard";

export async function BlogTeasers() {
  const result = await safe(() => getLatestPosts(3));
  const demo = !result.ok && result.error === "not-configured";
  const posts: CardPost[] = result.ok
    ? result.data
    : demo ? samplePosts.map((p) => ({ id: p.id, title: p.title, excerpt: p.excerpt, category: { name: p.category, slug: "" }, imageUrl: p.image })) : [];

  return (
    <section aria-labelledby="blog-heading" className="bg-soft py-12 sm:py-16">
      <Container>
        <SectionHeading id="blog-heading" title="Dog care advice" subtitle="Practical guides on feeding, training, grooming and choosing the right breed." />
        <ul className="mt-6 flex flex-wrap justify-center gap-2">
          {blogCategories.map((c) => (
            <li key={c.slug}>
              <Link href={`/blog?category=${c.slug}`} className="inline-block rounded-full border border-line bg-white px-4 py-1.5 text-sm font-semibold text-brand hover:border-brand">{c.label}</Link>
            </li>
          ))}
        </ul>
        {posts.length > 0 ? (
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {posts.map((post) => <li key={post.id}><PostCard post={post} sample={demo} /></li>)}
          </ul>
        ) : (
          <p className="mx-auto mt-8 max-w-md rounded-2xl bg-white p-6 text-center text-muted shadow-card">Our first articles are on the way. Check back soon.</p>
        )}
        <div className="mt-8 text-center">
          <Link href="/blog" className={buttonStyles({ variant: "brand" })}>Visit the blog<ArrowRight className="size-4" aria-hidden="true" /></Link>
        </div>
      </Container>
    </section>
  );
}

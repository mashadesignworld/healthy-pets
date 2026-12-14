import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { siteConfig } from "@/lib/config/site";
import { getPostBySlug, getRelatedPosts } from "@/lib/data/blog";
import { safe } from "@/lib/data/safe";
import { formatDate } from "@/lib/utils/date";
import { messages } from "@/lib/whatsapp";
import { Container } from "@/components/shared/Container";
import { CtaBand } from "@/components/shared/CtaBand";
import { JsonLd } from "@/components/shared/JsonLd";
import { PageHeader } from "@/components/shared/PageHeader";
import { ErrorState } from "@/components/shared/StateMessages";
import { Markdown } from "@/components/blog/Markdown";
import { PostCard } from "@/components/blog/PostCard";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await safe(() => getPostBySlug(slug));
  if (!r.ok || !r.data) return { title: "Article not found" };
  const p = r.data;
  const title = p.seo_title || p.title;
  const description = p.seo_description || p.excerpt || undefined;
  return {
    title,
    description,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { type: "article", title, description, publishedTime: p.published_at ?? undefined, images: p.imageUrl ? [{ url: p.imageUrl }] : undefined },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const result = await safe(async () => {
    const post = await getPostBySlug(slug);
    if (!post) return null;
    return { post, related: await getRelatedPosts(post) };
  });

  if (!result.ok) {
    return (<><PageHeader title="Blog" crumbs={[{ label: "Blog", href: "/blog" }]} /><Container className="py-10"><ErrorState reason={result.error} /></Container></>);
  }
  if (!result.data) notFound();
  const { post, related } = result.data;

  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Article", headline: post.title, description: post.excerpt ?? undefined,
        datePublished: post.published_at ?? undefined, dateModified: post.updated_at,
        author: { "@type": "Person", name: post.author_name ?? siteConfig.name },
        publisher: { "@type": "Organization", name: siteConfig.name },
        image: post.imageUrl ? [post.imageUrl] : undefined,
      }} />
      <PageHeader title={post.title} crumbs={[{ label: "Blog", href: "/blog" }, ...(post.category ? [{ label: post.category.name, href: `/blog?category=${post.category.slug}` }] : [])]} />
      <Container className="max-w-3xl py-8 sm:py-10">
        <p className="text-sm text-muted">
          {post.published_at && <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>}
          {post.author_name && <> · By {post.author_name}</>}
          {post.category && <> · {post.category.name}</>}
        </p>
        {post.imageUrl && (
          <div className="relative mt-5 aspect-[16/9] overflow-hidden rounded-2xl">
            <Image src={post.imageUrl} alt={post.cover_image_alt ?? post.title} fill priority sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
          </div>
        )}
        <article className="mt-6"><Markdown source={post.content} /></article>
      </Container>

      {related.length > 0 && (
        <Container className="pb-12">
          <h2 className="mb-5 text-xl font-bold text-brand">Related articles</h2>
          <ul className="grid gap-5 md:grid-cols-3">{related.map((p) => <li key={p.id}><PostCard post={p} /></li>)}</ul>
        </Container>
      )}
      <CtaBand title="Questions about your pet?" text="Message us on WhatsApp and we will help." message={messages.general()} />
    </>
  );
}

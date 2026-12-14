import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { getBlogCategories, getFeaturedPost, getPosts } from "@/lib/data/blog";
import { safe } from "@/lib/data/safe";
import { first, pageNumber, type SearchParams } from "@/lib/utils/params";
import { messages } from "@/lib/whatsapp";
import { cn } from "@/lib/utils/cn";
import { Container } from "@/components/shared/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { EmptyState, ErrorState } from "@/components/shared/StateMessages";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { PostCard } from "@/components/blog/PostCard";

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const sp = await searchParams;
  return {
    title: "Blog",
    description: "Dog nutrition, puppy care, grooming tips, training advice and breed information from Healthy Pets.",
    alternates: { canonical: "/blog" },
    robots: Object.keys(sp).length > 0 ? { index: false, follow: true } : undefined,
  };
}

export default async function BlogPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const q = first(sp.q), category = first(sp.category), page = pageNumber(sp.page);
  const filtered = Boolean(q || category);

  const result = await safe(async () => {
    const [list, categories, featured] = await Promise.all([
      getPosts({ q, category, page }),
      getBlogCategories(),
      !filtered && page === 1 ? getFeaturedPost() : Promise.resolve(null),
    ]);
    return { list, categories, featured };
  });

  return (
    <>
      <PageHeader title="Blog" intro="Practical advice on feeding, puppy care, grooming, training and breeds." crumbs={[{ label: "Blog" }]} />
      <Container className="py-8 sm:py-10">
        {!result.ok ? (
          <ErrorState reason={result.error} />
        ) : (
          <>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <nav aria-label="Blog categories" className="flex flex-wrap gap-2">
                {[{ slug: "", name: "All" }, ...result.data.categories].map((c) => {
                  const active = (category ?? "") === c.slug;
                  return (
                    <Link key={c.slug || "all"} href={c.slug ? `/blog?category=${c.slug}` : "/blog"} aria-current={active ? "page" : undefined}
                      className={cn("rounded-full border px-4 py-1.5 text-sm font-semibold", active ? "border-brand bg-brand text-white" : "border-line bg-white text-brand hover:border-brand")}>
                      {c.name}
                    </Link>
                  );
                })}
              </nav>
              <form action="/blog" method="get" role="search" className="relative w-full lg:w-72">
                {category && <input type="hidden" name="category" value={category} />}
                <label htmlFor="blog-q" className="sr-only">Search articles</label>
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                <input id="blog-q" name="q" defaultValue={q} placeholder="Search articles" className="h-11 w-full rounded-full border border-line bg-soft pl-9 pr-4 text-sm" />
              </form>
            </div>

            {result.data.featured && (
              <section aria-label="Featured article" className="mt-8">
                <div className="max-w-md"><PostCard post={result.data.featured} /></div>
              </section>
            )}

            <div className="mt-8">
              {result.data.list.items.length === 0 ? (
                <EmptyState title={filtered ? "No articles match your search" : "Articles are coming soon"}>
                  <p>{filtered ? "Try a different word or category." : "We are writing our first guides. In the meantime, ask us anything on WhatsApp."}</p>
                  <div className="mt-4 flex justify-center"><WhatsAppButton message={messages.general()}>Ask on WhatsApp</WhatsAppButton></div>
                </EmptyState>
              ) : (
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {result.data.list.items.map((p) => <li key={p.id}><PostCard post={p} /></li>)}
                </ul>
              )}
            </div>
            <Pagination page={result.data.list.page} totalPages={result.data.list.totalPages} basePath="/blog" params={sp} />
          </>
        )}
      </Container>
    </>
  );
}

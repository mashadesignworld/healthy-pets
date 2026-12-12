import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { blogCategories, samplePosts } from "@/lib/data/home";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { buttonStyles } from "@/components/shared/buttonStyles";
import { PostCard } from "@/components/blog/PostCard";

export function BlogTeasers() {
  return (
    <section aria-labelledby="blog-heading" className="bg-soft py-12 sm:py-16">
      <Container>
        <SectionHeading id="blog-heading" title="Dog care advice" subtitle="Practical guides on feeding, training, grooming and choosing the right breed." />
        <ul className="mt-6 flex flex-wrap justify-center gap-2">
          {blogCategories.map((c) => (
            <li key={c.slug}>
              <Link href={`/blog?category=${c.slug}`} className="inline-block rounded-full border border-line bg-white px-4 py-1.5 text-sm font-semibold text-brand hover:border-brand">
                {c.label}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {samplePosts.map((post) => (
            <li key={post.id}>
              <PostCard post={post} />
            </li>
          ))}
        </ul>
        <div className="mt-8 text-center">
          <Link href="/blog" className={buttonStyles({ variant: "brand" })}>
            Visit the blog
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </Container>
    </section>
  );
}

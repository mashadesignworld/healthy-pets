import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import type { CardPost } from "@/types/catalogue";
import { formatDate } from "@/lib/utils/date";
import { Photo } from "@/components/shared/Photo";
import { SampleBadge } from "@/components/shared/SampleBadge";

export function PostCard({ post, sample }: { post: CardPost; sample?: boolean }) {
  const href = post.slug ? `/blog/${post.slug}` : "/blog";
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-shadow hover:shadow-lift">
      <div className="relative">
        <Photo src={post.imageUrl} alt={post.imageAlt ?? post.title} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[16/10]" fallback={<BookOpen />} />
        {sample && <span className="absolute left-3 top-3"><SampleBadge>Sample article</SampleBadge></span>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-accent-700">
          {post.category?.name}
          {post.category && post.publishedAt && <span className="text-muted"> · </span>}
          {post.publishedAt && <time dateTime={post.publishedAt} className="font-medium text-muted">{formatDate(post.publishedAt)}</time>}
        </p>
        <h3 className="mt-1.5 font-heading text-lg font-bold leading-snug text-brand">{post.title}</h3>
        {post.excerpt && <p className="mt-2 text-sm text-muted">{post.excerpt}</p>}
        <Link href={href} className="mt-4 inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-brand after:absolute after:inset-0">
          Read more <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

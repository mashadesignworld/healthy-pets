import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { isUuid } from "@/lib/admin/queries";
import { getPostForEdit, listBlogCategoriesAdmin } from "@/lib/admin/queries-content";
import { deletePostAction } from "@/lib/admin/actions/blog";
import { BUCKETS } from "@/lib/supabase/storage";
import { first, type SearchParams } from "@/lib/utils/params";
import { Notice, PageTitle, subtleLink } from "@/components/admin/AdminUi";
import { BlogPostForm } from "@/components/admin/BlogPostForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { SingleImageField } from "@/components/admin/SingleImageField";

export const metadata: Metadata = { title: "Edit article" };
type Props = { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> };

export default async function EditPostPage({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!isUuid(id)) notFound();
  const staff = await requireStaff();
  const [found, cats] = await Promise.all([getPostForEdit(staff.supabase, id), listBlogCategoriesAdmin(staff.supabase)]);
  if (!found) notFound();
  const { post, coverUrl } = found;
  const live = post.status === "published" && (!post.published_at || new Date(post.published_at).getTime() <= Date.now());
  return (
    <>
      <PageTitle title={post.title} subtitle={live ? "Live on the website" : post.status === "published" ? "Scheduled" : "Draft"}
        action={live ? <Link href={`/blog/${post.slug}`} target="_blank" className={subtleLink}><ExternalLink className="size-4" aria-hidden="true" />View on website</Link> : undefined} />
      {first(sp.created) && <Notice>Article saved. Add a cover photo below, then set the status to Published when you are ready.</Notice>}
      <div className="space-y-8">
        <BlogPostForm post={post} categories={cats.map((c) => ({ id: c.id, name: c.name }))} />
        <SingleImageField kind="post" id={post.id} bucket={BUCKETS.blog} imageUrl={coverUrl} label="Cover photo" hint="Shown at the top of the article and on its card. A wide photo works best." />
        <section aria-labelledby="danger-h" className="rounded-2xl border border-red-200 bg-white p-5 sm:p-6">
          <h2 id="danger-h" className="font-heading text-lg font-bold text-red-800">Delete this article</h2>
          <p className="mb-4 mt-1 text-sm text-muted">To hide it temporarily, set the status back to Draft instead.</p>
          <DeleteButton action={deletePostAction.bind(null, post.id)} confirmText={`Delete “${post.title}”? This cannot be undone.`} label="Delete article" />
        </section>
      </div>
    </>
  );
}

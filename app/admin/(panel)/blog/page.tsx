import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { listPosts } from "@/lib/admin/queries-content";
import { first, oneOf, pageNumber, type SearchParams } from "@/lib/utils/params";
import { formatDate } from "@/lib/utils/date";
import { Badge, Notice, PageTitle, primaryLink, subtleLink } from "@/components/admin/AdminUi";
import { inputClass } from "@/components/admin/fields";
import { Pagination } from "@/components/shared/Pagination";

export const metadata: Metadata = { title: "Blog" };

export default async function AdminBlogPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const staff = await requireStaff();
  const q = first(sp.q), status = oneOf(first(sp.status), ["draft", "published"] as const);
  const { rows, total, totalPages } = await listPosts(staff.supabase, { q, status, page: pageNumber(sp.page) });
  const now = Date.now();
  return (
    <>
      <PageTitle title="Blog" subtitle={`${total} article${total === 1 ? "" : "s"}`} action={
        <div className="flex gap-2"><Link href="/admin/blog/categories" className={subtleLink}>Categories</Link><Link href="/admin/blog/new" className={primaryLink}><Plus className="size-4" aria-hidden="true" />Write an article</Link></div>} />
      {first(sp.deleted) && <Notice>Article deleted.</Notice>}
      <form method="get" className="mb-5 flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="q">Search articles</label>
        <input id="q" name="q" defaultValue={q} placeholder="Search by title" className={`${inputClass} max-w-xs`} />
        <label className="sr-only" htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={status ?? ""} className={`${inputClass} max-w-[10rem]`}><option value="">All</option><option value="published">Published</option><option value="draft">Drafts</option></select>
        <button type="submit" className={subtleLink}>Filter</button>
        {(q || status) && <Link href="/admin/blog" className="self-center text-sm font-semibold text-muted underline">Clear</Link>}
      </form>
      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-muted">{q || status ? "No articles match." : "No articles yet. Write your first one."}</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="border-b border-line bg-soft text-xs uppercase tracking-wide text-muted"><tr><th className="p-3">Article</th><th className="p-3">Category</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map((p) => {
                const live = p.status === "published" && (!p.published_at || new Date(p.published_at).getTime() <= now);
                const scheduled = p.status === "published" && !live;
                return (
                  <tr key={p.id}>
                    <td className="p-3"><Link href={`/admin/blog/${p.id}`} className="font-semibold text-brand hover:underline">{p.title}</Link>{p.is_featured && <span className="ml-2"><Badge tone="blue">Featured</Badge></span>}</td>
                    <td className="p-3 text-muted">{p.category ?? "None"}</td>
                    <td className="p-3">{live ? <Badge tone="green">Live · {p.published_at ? formatDate(p.published_at) : ""}</Badge> : scheduled ? <Badge tone="amber">Scheduled · {formatDate(p.published_at!)}</Badge> : <Badge tone="grey">Draft</Badge>}</td>
                    <td className="p-3"><div className="flex justify-end gap-2"><Link href={`/admin/blog/${p.id}`} className={subtleLink}><Pencil className="size-3.5" aria-hidden="true" />Edit</Link>{live && <Link href={`/blog/${p.slug}`} target="_blank" className={subtleLink} aria-label={`View ${p.title} on the website`}><ExternalLink className="size-3.5" aria-hidden="true" /></Link>}</div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={pageNumber(sp.page)} totalPages={totalPages} basePath="/admin/blog" params={sp} />
    </>
  );
}

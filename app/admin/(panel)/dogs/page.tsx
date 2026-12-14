import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { listDogs } from "@/lib/admin/queries";
import { formatPrice } from "@/lib/utils/format";
import { first, oneOf, pageNumber, type SearchParams } from "@/lib/utils/params";
import { Badge, Notice, PageTitle, primaryLink, subtleLink } from "@/components/admin/AdminUi";
import { PublishToggle } from "@/components/admin/PublishToggle";
import { Pagination } from "@/components/shared/Pagination";
import { Photo } from "@/components/shared/Photo";
import { AppIcon } from "@/components/shared/AppIcon";
import { inputClass } from "@/components/admin/fields";

export const metadata: Metadata = { title: "Dogs" };
const tone = { available: "green", reserved: "amber", sold: "grey", unavailable: "grey" } as const;
const label = { available: "Available", reserved: "Reserved", sold: "Sold", unavailable: "Not available" } as const;

export default async function AdminDogsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const staff = await requireStaff();
  const q = first(sp.q), status = oneOf(first(sp.status), ["published", "draft"] as const);
  const { rows, total, totalPages } = await listDogs(staff.supabase, { q, status, page: pageNumber(sp.page) });

  return (
    <>
      <PageTitle title="Dogs" subtitle={`${total} listing${total === 1 ? "" : "s"}`} action={<Link href="/admin/dogs/new" className={primaryLink}><Plus className="size-4" aria-hidden="true" />Add a dog</Link>} />
      {first(sp.deleted) && <Notice>Dog deleted.</Notice>}

      <form method="get" className="mb-5 flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="q">Search dogs</label>
        <input id="q" name="q" defaultValue={q} placeholder="Search by name or breed" className={`${inputClass} max-w-xs`} />
        <label className="sr-only" htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={status ?? ""} className={`${inputClass} max-w-[10rem]`}>
          <option value="">All</option><option value="published">Published</option><option value="draft">Drafts</option>
        </select>
        <button type="submit" className={subtleLink}>Filter</button>
        {(q || status) && <Link href="/admin/dogs" className="self-center text-sm font-semibold text-muted underline">Clear</Link>}
      </form>

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-muted">{q || status ? "No dogs match your filters." : "No dogs yet. Add your first listing."}</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-line bg-soft text-xs uppercase tracking-wide text-muted">
              <tr><th className="p-3">Dog</th><th className="p-3">Price</th><th className="p-3">Availability</th><th className="p-3">Website</th><th className="p-3 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((d) => (
                <tr key={d.id}>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <Photo src={d.thumb} alt="" sizes="56px" className="size-14 shrink-0 rounded-lg" fallback={<AppIcon name="dog" />} />
                      <div className="min-w-0">
                        <Link href={`/admin/dogs/${d.id}`} className="font-semibold text-brand hover:underline">{d.name}</Link>
                        <p className="text-xs text-muted">{d.breed} · <span className="capitalize">{d.gender}</span></p>
                        <div className="mt-1 flex gap-1.5">{d.is_featured && <Badge tone="blue">Featured</Badge>}{d.listing_type === "adoption" && <Badge tone="grey">Adoption</Badge>}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 whitespace-nowrap">{d.price_kes === null ? <span className="text-muted">On request</span> : formatPrice(d.price_kes)}</td>
                  <td className="p-3"><Badge tone={tone[d.availability]}>{label[d.availability]}</Badge></td>
                  <td className="p-3"><PublishToggle table="dogs" id={d.id} published={d.is_published} /></td>
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/dogs/${d.id}`} className={subtleLink}><Pencil className="size-3.5" aria-hidden="true" />Edit</Link>
                      {d.is_published && <Link href={`/dogs/${d.slug}`} target="_blank" className={subtleLink} aria-label={`View ${d.name} on the website`}><ExternalLink className="size-3.5" aria-hidden="true" /></Link>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={pageNumber(sp.page)} totalPages={totalPages} basePath="/admin/dogs" params={sp} />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { listCategories, listProducts } from "@/lib/admin/queries";
import { formatPrice } from "@/lib/utils/format";
import { first, oneOf, pageNumber, type SearchParams } from "@/lib/utils/params";
import { Badge, Notice, PageTitle, primaryLink, subtleLink } from "@/components/admin/AdminUi";
import { PublishToggle } from "@/components/admin/PublishToggle";
import { inputClass } from "@/components/admin/fields";
import { AppIcon } from "@/components/shared/AppIcon";
import { Pagination } from "@/components/shared/Pagination";
import { Photo } from "@/components/shared/Photo";

export const metadata: Metadata = { title: "Products" };
const tone = { in_stock: "green", low_stock: "amber", out_of_stock: "red", on_request: "grey" } as const;
const label = { in_stock: "In stock", low_stock: "Low stock", out_of_stock: "Out of stock", on_request: "Ask" } as const;

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const staff = await requireStaff();
  const q = first(sp.q), status = oneOf(first(sp.status), ["published", "draft"] as const), category = first(sp.category);
  const [{ rows, total, totalPages }, categories] = await Promise.all([
    listProducts(staff.supabase, { q, status, category, page: pageNumber(sp.page) }),
    listCategories(staff.supabase),
  ]);
  const roots = categories.filter((c) => !c.parent_id);

  return (
    <>
      <PageTitle title="Products" subtitle={`${total} product${total === 1 ? "" : "s"}`} action={<Link href="/admin/products/new" className={primaryLink}><Plus className="size-4" aria-hidden="true" />Add a product</Link>} />
      {first(sp.deleted) && <Notice>Product deleted.</Notice>}

      <form method="get" className="mb-5 flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="q">Search products</label>
        <input id="q" name="q" defaultValue={q} placeholder="Search name, brand or SKU" className={`${inputClass} max-w-xs`} />
        <label className="sr-only" htmlFor="category">Category</label>
        <select id="category" name="category" defaultValue={category ?? ""} className={`${inputClass} max-w-[12rem]`}>
          <option value="">All categories</option>
          {roots.map((r) => (
            <optgroup key={r.id} label={r.name}>
              <option value={r.id}>{r.name}</option>
              {categories.filter((c) => c.parent_id === r.id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </optgroup>
          ))}
        </select>
        <label className="sr-only" htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={status ?? ""} className={`${inputClass} max-w-[10rem]`}>
          <option value="">All</option><option value="published">Published</option><option value="draft">Drafts</option>
        </select>
        <button type="submit" className={subtleLink}>Filter</button>
        {(q || status || category) && <Link href="/admin/products" className="self-center text-sm font-semibold text-muted underline">Clear</Link>}
      </form>

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-muted">{q || status || category ? "No products match your filters." : "No products yet. Add your first product."}</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="border-b border-line bg-soft text-xs uppercase tracking-wide text-muted">
              <tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Website</th><th className="p-3 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((p) => (
                <tr key={p.id}>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <Photo src={p.thumb} alt="" sizes="56px" fit="contain" tone="light" className="size-14 shrink-0 rounded-lg" fallback={<AppIcon name="bone" />} />
                      <div className="min-w-0">
                        <Link href={`/admin/products/${p.id}`} className="font-semibold text-brand hover:underline">{p.name}</Link>
                        <p className="text-xs text-muted">{p.brand ?? "No brand"}</p>
                        {p.is_featured && <div className="mt-1"><Badge tone="blue">Featured</Badge></div>}
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-muted">{p.category ?? "None"}</td>
                  <td className="p-3 whitespace-nowrap">{p.price_kes === null ? <span className="text-muted">On request</span> : formatPrice(p.price_kes)}</td>
                  <td className="p-3"><Badge tone={tone[p.availability]}>{label[p.availability]}</Badge></td>
                  <td className="p-3"><PublishToggle table="products" id={p.id} published={p.is_published} /></td>
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/products/${p.id}`} className={subtleLink}><Pencil className="size-3.5" aria-hidden="true" />Edit</Link>
                      {p.is_published && <Link href={`/shop/${p.slug}`} target="_blank" className={subtleLink} aria-label={`View ${p.name} on the website`}><ExternalLink className="size-3.5" aria-hidden="true" /></Link>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={pageNumber(sp.page)} totalPages={totalPages} basePath="/admin/products" params={sp} />
    </>
  );
}

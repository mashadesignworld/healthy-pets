import Link from "next/link";
import { Search } from "lucide-react";
import type { CategoryRow } from "@/lib/data/catalogue";
import { cn } from "@/lib/utils/cn";

type Values = { q?: string; category?: string; brand?: string; min?: number; max?: number; sort?: string };

const field = "h-11 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink";

/** Plain GET form: works without JavaScript and keeps every filter in the URL (shareable, back-button friendly). */
export function ShopFilters({ action, categories, brands, values, hiddenCategory }: {
  action: string;
  categories?: CategoryRow[];          // omit to hide the category select
  brands: string[];
  values: Values;
  hiddenCategory?: string;             // keeps a category chosen elsewhere (e.g. Dog Food tabs)
}) {
  const roots = categories?.filter((c) => !c.parent_id) ?? [];
  return (
    <form action={action} method="get" className="grid gap-3 rounded-2xl bg-soft p-4 sm:grid-cols-2 lg:grid-cols-6">
      {hiddenCategory && <input type="hidden" name="category" value={hiddenCategory} />}
      <div className="relative sm:col-span-2 lg:col-span-2">
        <label htmlFor="f-q" className="sr-only">Search</label>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input id="f-q" name="q" defaultValue={values.q} placeholder="Search products or brands" className={cn(field, "pl-9")} />
      </div>
      {categories && (
        <div>
          <label htmlFor="f-cat" className="sr-only">Category</label>
          <select id="f-cat" name="category" defaultValue={values.category ?? ""} className={field}>
            <option value="">All categories</option>
            {roots.map((r) => (
              <optgroup key={r.id} label={r.name}>
                <option value={r.slug}>All {r.name}</option>
                {categories.filter((c) => c.parent_id === r.id).map((c) => (
                  <option key={c.id} value={c.slug}>{c.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      )}
      {brands.length > 0 && (
        <div>
          <label htmlFor="f-brand" className="sr-only">Brand</label>
          <select id="f-brand" name="brand" defaultValue={values.brand ?? ""} className={field}>
            <option value="">All brands</option>
            {brands.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="f-min" className="sr-only">Minimum price (KES)</label>
          <input id="f-min" name="min" type="number" min="0" inputMode="numeric" defaultValue={values.min} placeholder="Min KES" className={field} />
        </div>
        <div>
          <label htmlFor="f-max" className="sr-only">Maximum price (KES)</label>
          <input id="f-max" name="max" type="number" min="0" inputMode="numeric" defaultValue={values.max} placeholder="Max KES" className={field} />
        </div>
      </div>
      <div>
        <label htmlFor="f-sort" className="sr-only">Sort by</label>
        <select id="f-sort" name="sort" defaultValue={values.sort ?? "newest"} className={field}>
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>
      <div className="flex gap-2 sm:col-span-2 lg:col-span-6 lg:justify-end">
        <button type="submit" className="h-11 flex-1 rounded-full bg-brand px-6 text-sm font-semibold text-white hover:bg-brand-700 lg:flex-none">Apply filters</button>
        <Link href={hiddenCategory ? `${action}?category=${hiddenCategory}` : action} className="grid h-11 place-items-center rounded-full border border-line bg-white px-5 text-sm font-semibold text-brand hover:border-brand">
          Clear
        </Link>
      </div>
    </form>
  );
}

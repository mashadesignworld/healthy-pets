import Link from "next/link";
import { Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { getDashboardStats } from "@/lib/admin/queries";
import { latestEnquiries } from "@/lib/admin/queries-content";
import { formatDate } from "@/lib/utils/date";
import { Badge } from "@/components/admin/AdminUi";
import { Card, Notice, PageTitle, primaryLink } from "@/components/admin/AdminUi";
import { first, type SearchParams } from "@/lib/utils/params";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const staff = await requireStaff();
  const [s, latest] = await Promise.all([getDashboardStats(staff.supabase), latestEnquiries(staff.supabase, 5)]);

  return (
    <>
      <PageTitle
        title={`Hello${staff.fullName ? `, ${staff.fullName.split(" ")[0]}` : ""}`}
        subtitle="Here is what is on your website."
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/dogs/new" className={primaryLink}><Plus className="size-4" aria-hidden="true" />Add a dog</Link>
            <Link href="/admin/products/new" className={primaryLink}><Plus className="size-4" aria-hidden="true" />Add a product</Link>
          </div>
        }
      />
      {first(sp.denied) && <Notice tone="amber">That area is for administrators only.</Notice>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card href="/admin/dogs" label="Dog listings" value={s.dogs} hint={`${s.draftDogs} draft`} />
        <Card href="/admin/dogs?status=published" label="Available dogs" value={s.availableDogs} hint="Published and available" />
        <Card href="/admin/products" label="Products" value={s.products} hint={`${s.draftProducts} draft`} />
        <Card href="/admin/categories" label="Product categories" value={s.categories} />
        <Card href="/admin/grooming" label="Grooming services" value={s.grooming} />
        <Card href="/admin/training" label="Training programmes" value={s.training} />
        <Card href="/admin/blog" label="Blog articles" value={s.posts} />
        <Card href="/admin/messages" label="New messages" value={s.newEnquiries} hint="Waiting for a reply" tone={s.newEnquiries > 0 ? "alert" : undefined} />
      </div>

      <section aria-labelledby="latest-h" className="mt-8">
        <div className="mb-3 flex items-center justify-between"><h2 id="latest-h" className="font-heading text-lg font-bold text-brand">Latest messages</h2><Link href="/admin/messages" className="text-sm font-semibold text-accent-700 underline">See all</Link></div>
        {latest.length === 0 ? <p className="rounded-2xl border border-dashed border-line bg-white p-6 text-center text-muted">No messages yet.</p> : (
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
            {latest.map((m) => (
              <li key={m.id}><Link href={`/admin/messages/${m.id}`} className="flex flex-wrap items-center gap-3 p-4 hover:bg-soft">
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-brand">{m.name}</p><p className="truncate text-sm text-muted">{m.subject ? `${m.subject}: ` : ""}{m.message}</p></div>
                <time dateTime={m.created_at} className="text-xs text-muted">{formatDate(m.created_at)}</time>
                <Badge tone={m.status === "new" ? "amber" : m.status === "read" ? "blue" : "green"}>{m.status}</Badge>
              </Link></li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

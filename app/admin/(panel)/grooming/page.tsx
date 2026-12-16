import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { listGrooming } from "@/lib/admin/queries-content";
import { formatPrice } from "@/lib/utils/format";
import { first, type SearchParams } from "@/lib/utils/params";
import { Badge, Notice, PageTitle, primaryLink, subtleLink } from "@/components/admin/AdminUi";

export const metadata: Metadata = { title: "Grooming" };

export default async function AdminGroomingPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const staff = await requireStaff();
  const items = await listGrooming(staff.supabase);
  return (
    <>
      <PageTitle title="Grooming services" subtitle="Shown on the Grooming page once published." action={<Link href="/admin/grooming/new" className={primaryLink}><Plus className="size-4" aria-hidden="true" />Add a service</Link>} />
      {first(sp.deleted) && <Notice>Service deleted.</Notice>}
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[34rem] text-left text-sm">
          <thead className="border-b border-line bg-soft text-xs uppercase tracking-wide text-muted"><tr><th className="p-3">Service</th><th className="p-3">Price</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-line">
            {items.map((g) => (
              <tr key={g.id}>
                <td className="p-3"><Link href={`/admin/grooming/${g.id}`} className="font-semibold text-brand hover:underline">{g.name}</Link></td>
                <td className="p-3 whitespace-nowrap">{g.price_kes === null ? <span className="text-muted">On request</span> : formatPrice(g.price_kes)}</td>
                <td className="p-3"><div className="flex flex-wrap gap-1.5">{g.is_published ? <Badge tone="green">Published</Badge> : <Badge tone="grey">Draft</Badge>}{!g.is_available && <Badge tone="amber">Not booking</Badge>}</div></td>
                <td className="p-3 text-right"><Link href={`/admin/grooming/${g.id}`} className={subtleLink}><Pencil className="size-3.5" aria-hidden="true" />Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted">The six services from the plan start as drafts. Add a description and price, then tick “Published”. Until one is published, the website lists the service names with “Ask us for details and pricing”.</p>
    </>
  );
}

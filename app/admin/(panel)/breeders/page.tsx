import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { listBreeders } from "@/lib/admin/queries";
import { first, type SearchParams } from "@/lib/utils/params";
import { Badge, Notice, PageTitle, primaryLink, subtleLink } from "@/components/admin/AdminUi";

export const metadata: Metadata = { title: "Breeders" };

export default async function AdminBreedersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const staff = await requireStaff();
  const breeders = await listBreeders(staff.supabase);
  return (
    <>
      <PageTitle title="Breeders" subtitle="People and kennels you list dogs for." action={<Link href="/admin/breeders/new" className={primaryLink}><Plus className="size-4" aria-hidden="true" />Add a breeder</Link>} />
      {first(sp.deleted) && <Notice>Breeder deleted. Their dogs are now listed without a breeder.</Notice>}
      {breeders.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-muted">No breeders yet. Add one, then choose them when you add a dog.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="border-b border-line bg-soft text-xs uppercase tracking-wide text-muted"><tr><th className="p-3">Breeder</th><th className="p-3">Location</th><th className="p-3">Dogs</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-line">
              {breeders.map((b) => (
                <tr key={b.id}>
                  <td className="p-3"><Link href={`/admin/breeders/${b.id}`} className="font-semibold text-brand hover:underline">{b.name}</Link></td>
                  <td className="p-3 text-muted">{b.location ?? "-"}</td>
                  <td className="p-3">{b.dogCount}</td>
                  <td className="p-3"><div className="flex flex-wrap gap-1.5">{b.is_verified ? <Badge tone="green">Verified</Badge> : <Badge tone="grey">Not verified</Badge>}{!b.is_active && <Badge tone="amber">Inactive</Badge>}</div></td>
                  <td className="p-3 text-right"><Link href={`/admin/breeders/${b.id}`} className={subtleLink}><Pencil className="size-3.5" aria-hidden="true" />Edit</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

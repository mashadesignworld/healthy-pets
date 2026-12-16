import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { listProgrammes } from "@/lib/admin/queries-content";
import { formatPrice } from "@/lib/utils/format";
import { first, type SearchParams } from "@/lib/utils/params";
import { Badge, Notice, PageTitle, primaryLink, subtleLink } from "@/components/admin/AdminUi";

export const metadata: Metadata = { title: "Training" };

export default async function AdminTrainingPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const staff = await requireStaff();
  const items = await listProgrammes(staff.supabase);
  return (
    <>
      <PageTitle title="Training programmes" subtitle="Shown on the Training page once published." action={<Link href="/admin/training/new" className={primaryLink}><Plus className="size-4" aria-hidden="true" />Add a programme</Link>} />
      {first(sp.deleted) && <Notice>Programme deleted.</Notice>}
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[38rem] text-left text-sm">
          <thead className="border-b border-line bg-soft text-xs uppercase tracking-wide text-muted"><tr><th className="p-3">Programme</th><th className="p-3">Trainer</th><th className="p-3">Price</th><th className="p-3">Status</th><th className="p-3 text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-line">
            {items.map((p) => (
              <tr key={p.id}>
                <td className="p-3"><Link href={`/admin/training/${p.id}`} className="font-semibold text-brand hover:underline">{p.name}</Link></td>
                <td className="p-3 text-muted">{p.trainerName ?? "-"}</td>
                <td className="p-3 whitespace-nowrap">{p.price_kes === null ? <span className="text-muted">On request</span> : formatPrice(p.price_kes)}</td>
                <td className="p-3"><div className="flex flex-wrap gap-1.5">{p.is_published ? <Badge tone="green">Published</Badge> : <Badge tone="grey">Draft</Badge>}{!p.is_available && <Badge tone="amber">Not enrolling</Badge>}</div></td>
                <td className="p-3 text-right"><Link href={`/admin/training/${p.id}`} className={subtleLink}><Pencil className="size-3.5" aria-hidden="true" />Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

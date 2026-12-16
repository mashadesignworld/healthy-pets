import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { listTrainers } from "@/lib/admin/queries-content";
import { first, type SearchParams } from "@/lib/utils/params";
import { Badge, Notice, PageTitle, primaryLink, subtleLink } from "@/components/admin/AdminUi";
import { AppIcon } from "@/components/shared/AppIcon";
import { Photo } from "@/components/shared/Photo";

export const metadata: Metadata = { title: "Team" };

export default async function AdminTrainersPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const staff = await requireStaff();
  const people = await listTrainers(staff.supabase);
  return (
    <>
      <PageTitle title="Team and trainers" subtitle="Shown on the Training and About pages." action={<Link href="/admin/trainers/new" className={primaryLink}><Plus className="size-4" aria-hidden="true" />Add a person</Link>} />
      {first(sp.deleted) && <Notice>Person removed.</Notice>}
      {people.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-muted">No team members yet. The team sections stay hidden on the website until you add someone.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {people.map((t) => (
            <li key={t.id} className="flex gap-4 rounded-2xl border border-line bg-white p-4">
              <Photo src={t.photoUrl} alt="" sizes="80px" className="size-20 shrink-0 rounded-xl" fallback={<AppIcon name="paw" />} />
              <div className="min-w-0 flex-1">
                <Link href={`/admin/trainers/${t.id}`} className="font-semibold text-brand hover:underline">{t.name}</Link>
                <p className="truncate text-sm text-muted">{t.role_title ?? "No role set"}</p>
                <div className="mt-2 flex items-center gap-2">{t.is_active ? <Badge tone="green">Shown</Badge> : <Badge tone="grey">Hidden</Badge>}<Link href={`/admin/trainers/${t.id}`} className={subtleLink}><Pencil className="size-3.5" aria-hidden="true" />Edit</Link></div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

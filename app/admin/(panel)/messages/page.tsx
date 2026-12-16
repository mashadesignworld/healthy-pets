import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { listEnquiries } from "@/lib/admin/queries-content";
import { first, oneOf, pageNumber, type SearchParams } from "@/lib/utils/params";
import { formatDate } from "@/lib/utils/date";
import { Badge, Notice, PageTitle, subtleLink } from "@/components/admin/AdminUi";
import { Pagination } from "@/components/shared/Pagination";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = { title: "Messages" };
const tone = { new: "amber", read: "blue", handled: "green" } as const;

export default async function MessagesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const staff = await requireStaff();
  const type = oneOf(first(sp.type), ["contact", "newsletter"] as const) ?? "contact";
  const status = oneOf(first(sp.status), ["new", "read", "handled"] as const);
  const page = pageNumber(sp.page);
  const { rows, total, totalPages } = await listEnquiries(staff.supabase, { type, status: type === "contact" ? status : undefined, page });
  const tab = (active: boolean) => cn("rounded-full px-4 py-2 text-sm font-semibold", active ? "bg-brand text-white" : "bg-white text-brand border border-line hover:border-brand");

  return (
    <>
      <PageTitle title="Messages" subtitle="Messages from the Contact page and newsletter sign-ups." />
      {first(sp.deleted) && <Notice>Message deleted.</Notice>}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Link href="/admin/messages" className={tab(type === "contact")}>Contact messages</Link>
        <Link href="/admin/messages?type=newsletter" className={tab(type === "newsletter")}>Newsletter subscribers</Link>
        {type === "newsletter" && <a href="/admin/messages/export" className={`${subtleLink} ml-auto`}><Download className="size-4" aria-hidden="true" />Download all (CSV)</a>}
      </div>

      {type === "contact" && (
        <nav aria-label="Filter by status" className="mb-4 flex gap-2 text-sm">
          {[["", "All"], ["new", "New"], ["read", "Read"], ["handled", "Handled"]].map(([v, l]) => (
            <Link key={v} href={v ? `/admin/messages?status=${v}` : "/admin/messages"} aria-current={(status ?? "") === v ? "page" : undefined} className={cn("rounded-full px-3 py-1 font-semibold", (status ?? "") === v ? "bg-accent text-brand-950" : "text-muted hover:text-brand")}>{l}</Link>
          ))}
        </nav>
      )}

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-muted">{type === "contact" ? "No messages here." : "No subscribers yet."}</p>
      ) : type === "contact" ? (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {rows.map((m) => (
            <li key={m.id}>
              <Link href={`/admin/messages/${m.id}`} className="flex flex-wrap items-center gap-3 p-4 hover:bg-soft">
                <div className="min-w-0 flex-1">
                  <p className={cn("truncate text-sm", m.status === "new" ? "font-bold text-brand" : "font-semibold text-ink")}>{m.name} <span className="font-normal text-muted">· {m.email}</span></p>
                  <p className="truncate text-sm text-muted">{m.subject ? `${m.subject}: ` : ""}{m.message}</p>
                </div>
                <time dateTime={m.created_at} className="text-xs text-muted">{formatDate(m.created_at)}</time>
                <Badge tone={tone[m.status]}>{m.status}</Badge>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-soft text-xs uppercase tracking-wide text-muted"><tr><th className="p-3">Email</th><th className="p-3">Signed up</th></tr></thead>
            <tbody className="divide-y divide-line">{rows.map((r) => <tr key={r.id}><td className="p-3">{r.email}</td><td className="p-3 text-muted">{formatDate(r.created_at)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-sm text-muted">{total} total</p>
      <Pagination page={page} totalPages={totalPages} basePath="/admin/messages" params={sp} />
    </>
  );
}

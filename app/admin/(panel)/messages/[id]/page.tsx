import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { isUuid } from "@/lib/admin/queries";
import { getEnquiry } from "@/lib/admin/queries-content";
import { toWhatsAppNumber } from "@/lib/config/settings";
import { formatDate } from "@/lib/utils/date";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { Badge, PageTitle, subtleLink } from "@/components/admin/AdminUi";
import { MessageActions } from "@/components/admin/MessageActions";

export const metadata: Metadata = { title: "Message" };

export default async function MessagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const staff = await requireStaff();
  const m = await getEnquiry(staff.supabase, id);
  if (!m) notFound();
  const wa = m.phone ? toWhatsAppNumber(m.phone) : null;

  return (
    <>
      <PageTitle title={m.type === "contact" ? `Message from ${m.name}` : "Newsletter sign-up"} subtitle={formatDate(m.created_at)} action={<Link href={m.type === "contact" ? "/admin/messages" : "/admin/messages?type=newsletter"} className={subtleLink}>Back to messages</Link>} />
      <article className="max-w-3xl space-y-5 rounded-2xl border border-line bg-white p-6">
        <div className="flex flex-wrap items-center gap-2"><Badge tone={m.status === "new" ? "amber" : m.status === "read" ? "blue" : "green"}>{m.status}</Badge></div>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          {m.name && <div><dt className="font-semibold text-brand">Name</dt><dd>{m.name}</dd></div>}
          {m.email && <div><dt className="font-semibold text-brand">Email</dt><dd className="break-all">{m.email}</dd></div>}
          {m.phone && <div><dt className="font-semibold text-brand">Phone</dt><dd>{m.phone}</dd></div>}
          {m.subject && <div className="sm:col-span-2"><dt className="font-semibold text-brand">Subject</dt><dd>{m.subject}</dd></div>}
        </dl>
        {m.message && m.type === "contact" && <div><h2 className="mb-1 text-sm font-semibold text-brand">Message</h2><p className="whitespace-pre-wrap rounded-xl bg-soft p-4 text-ink">{m.message}</p></div>}
        <div className="flex flex-wrap gap-2">
          {m.email && <a href={`mailto:${m.email}${m.subject ? `?subject=${encodeURIComponent(`Re: ${m.subject}`)}` : ""}`} className={subtleLink}><Mail className="size-4" aria-hidden="true" />Reply by email</a>}
          {wa && <a href={buildWhatsAppUrl(undefined, wa)} target="_blank" rel="noopener noreferrer" className={subtleLink}><MessageCircle className="size-4" aria-hidden="true" />WhatsApp them</a>}
          {m.phone && <a href={`tel:${m.phone.replace(/[^\d+]/g, "")}`} className={subtleLink}><Phone className="size-4" aria-hidden="true" />Call</a>}
        </div>
        <MessageActions id={m.id} status={m.status} />
      </article>
    </>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { deleteMessageAction, setMessageStatusAction } from "@/lib/admin/actions/messages";

export function MessageActions({ id, status }: { id: string; status: "new" | "read" | "handled" }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();

  // Opening a new message marks it as read.
  useEffect(() => { if (status === "new") setMessageStatusAction(id, "read").then(() => router.refresh()); }, [id, status, router]);

  const set = (s: "new" | "read" | "handled") => start(async () => { const r = await setMessageStatusAction(id, s); setError(r.error); router.refresh(); });
  const btn = "rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-brand hover:border-brand disabled:opacity-60";
  return (
    <div className="flex flex-wrap items-center gap-2">
      {status !== "handled" && <button type="button" disabled={pending} onClick={() => set("handled")} className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">Mark as handled</button>}
      {status !== "new" && <button type="button" disabled={pending} onClick={() => set("new")} className={btn}>Mark as unread</button>}
      <button type="button" disabled={pending} onClick={() => { if (window.confirm("Delete this message permanently?")) start(async () => { const r = await deleteMessageAction(id); if (r?.error) setError(r.error); }); }} className="rounded-full px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60">Delete</button>
      {error && <p role="alert" className="w-full text-sm text-red-700">{error}</p>}
    </div>
  );
}

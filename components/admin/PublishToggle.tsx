"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { togglePublishedAction } from "@/lib/admin/actions/images";
import { cn } from "@/lib/utils/cn";

export function PublishToggle({ table, id, published }: { table: "dogs" | "products"; id: string; published: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(async () => { const r = await togglePublishedAction(table, id, !published); setError(Boolean(r.error)); router.refresh(); })}
      aria-label={published ? "Unpublish (hide from website)" : "Publish (show on website)"}
      title={error ? "Could not change. Try again." : published ? "Click to hide from the website" : "Click to show on the website"}
      className={cn("rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-60", error ? "bg-red-100 text-red-900" : published ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-200" : "bg-line text-muted hover:bg-amber-100 hover:text-amber-900")}
    >
      {pending ? "…" : published ? "Published" : "Draft"}
    </button>
  );
}

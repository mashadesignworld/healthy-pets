"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import type { ActionState } from "@/lib/admin/form";

/** Asks for confirmation, then runs a (bound) server action. Redirects happen inside the action. */
export function DeleteButton({ action, confirmText, label = "Delete" }: { action: () => Promise<ActionState>; confirmText: string; label?: string }) {
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  return (
    <div>
      <button
        type="button"
        disabled={pending}
        onClick={() => { if (window.confirm(confirmText)) start(async () => { const r = await action(); if (r?.error) setError(r.error); }); }}
        className="inline-flex items-center gap-2 rounded-full border border-red-300 bg-white px-5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
      >
        <Trash2 className="size-4" aria-hidden="true" />{pending ? "Deleting…" : label}
      </button>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}

import { isSupabaseConfigured } from "@/lib/supabase/config";

export type Safe<T> = { ok: true; data: T } | { ok: false; error: string };

/** Runs a query and turns any failure into a value, so a page can show a friendly message instead of crashing. */
export async function safe<T>(run: () => Promise<T>): Promise<Safe<T>> {
  if (!isSupabaseConfigured()) return { ok: false, error: "not-configured" };
  try {
    return { ok: true, data: await run() };
  } catch (e) {
    console.error("[data]", e instanceof Error ? e.message : e);
    return { ok: false, error: "query-failed" };
  }
}

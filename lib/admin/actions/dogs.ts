"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getStaff } from "@/lib/auth/session";
import { AdminError, deleteDogRecord, saveDogRecord } from "@/lib/admin/ops";
import { isUuid } from "@/lib/admin/queries";
import { text, type ActionState } from "@/lib/admin/form";
import { parseDogForm } from "@/lib/admin/parse";
import { BUCKETS } from "@/lib/supabase/storage";

const refreshPublic = (slug?: string) => {
  revalidatePath("/"); revalidatePath("/dogs"); revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/dogs/${slug}`);
};

export async function saveDogAction(formData: FormData): Promise<ActionState> {
  const staff = await getStaff();
  if (!staff) return { error: "Your session has expired. Please sign in again." };
  const id = text(formData, "id") || undefined;
  if (id && !isUuid(id)) return { error: "Invalid dog." };

  const parsed = parseDogForm(formData);
  if (!parsed.ok) return { error: parsed.error, fieldErrors: parsed.fieldErrors };

  let saved: { id: string; slug: string };
  try {
    saved = await saveDogRecord(staff.supabase, parsed.data, id);
  } catch (e) {
    if (e instanceof AdminError) return { error: e.message, fieldErrors: e.fieldErrors };
    throw e;
  }
  refreshPublic(saved.slug);
  if (!id) redirect(`/admin/dogs/${saved.id}?created=1`);
  return { ok: true, message: "Dog saved." };
}

export async function deleteDogAction(id: string): Promise<ActionState> {
  const staff = await getStaff();
  if (!staff) return { error: "Your session has expired. Please sign in again." };
  if (!isUuid(id)) return { error: "Invalid dog." };
  try {
    const paths = await deleteDogRecord(staff.supabase, id);
    if (paths.length) await staff.supabase.storage.from(BUCKETS.dogs).remove(paths);
  } catch (e) {
    if (e instanceof AdminError) return { error: e.message };
    throw e;
  }
  refreshPublic();
  redirect("/admin/dogs?deleted=1");
}

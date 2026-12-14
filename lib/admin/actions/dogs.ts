"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getStaff } from "@/lib/auth/session";
import { AdminError, deleteDogRecord, saveDogRecord } from "@/lib/admin/ops";
import { isUuid } from "@/lib/admin/queries";
import { bool, fieldErrors, firstError, numOrNull, text, type ActionState } from "@/lib/admin/form";
import { dogSchema } from "@/lib/validations/admin";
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

  const parsed = dogSchema.safeParse({
    name: text(formData, "name"), slug: text(formData, "slug"), breed: text(formData, "breed"), gender: text(formData, "gender"),
    date_of_birth: text(formData, "date_of_birth"), listing_type: text(formData, "listing_type"), availability: text(formData, "availability"),
    price_kes: numOrNull(formData, "price_kes"), location: text(formData, "location"), temperament: text(formData, "temperament"),
    description: text(formData, "description"), vaccination_documented: bool(formData, "vaccination_documented"),
    vaccination_details: text(formData, "vaccination_details"), health_check_documented: bool(formData, "health_check_documented"),
    health_check_details: text(formData, "health_check_details"), breeder_id: text(formData, "breeder_id"),
    is_featured: bool(formData, "is_featured"), is_published: bool(formData, "is_published"),
  });
  if (!parsed.success) { const fe = fieldErrors(parsed.error); return { error: firstError(fe), fieldErrors: fe }; }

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

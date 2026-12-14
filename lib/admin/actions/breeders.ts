"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getStaff } from "@/lib/auth/session";
import { AdminError, deleteBreederRecord, saveBreederRecord } from "@/lib/admin/ops";
import { isUuid } from "@/lib/admin/queries";
import { bool, fieldErrors, firstError, text, type ActionState } from "@/lib/admin/form";
import { breederSchema } from "@/lib/validations/admin";

export async function saveBreederAction(formData: FormData): Promise<ActionState> {
  const staff = await getStaff();
  if (!staff) return { error: "Your session has expired. Please sign in again." };
  const id = text(formData, "id") || undefined;
  if (id && !isUuid(id)) return { error: "Invalid breeder." };
  const isAdmin = staff.role === "admin";

  const parsed = breederSchema.safeParse({
    name: text(formData, "name"), location: text(formData, "location"), description: text(formData, "description"), is_active: bool(formData, "is_active"),
    phone: text(formData, "phone"), email: text(formData, "email"), address: text(formData, "address"), internal_notes: text(formData, "internal_notes"),
    // Verification can only be set by an admin; for everyone else these are forced off and ignored.
    is_verified: isAdmin && bool(formData, "is_verified"), verification_notes: isAdmin ? text(formData, "verification_notes") : "",
  });
  if (!parsed.success) { const fe = fieldErrors(parsed.error); return { error: firstError(fe), fieldErrors: fe }; }

  let saved: { id: string };
  try {
    saved = await saveBreederRecord(staff.supabase, parsed.data, { isAdmin }, id);
  } catch (e) {
    if (e instanceof AdminError) return { error: e.message, fieldErrors: e.fieldErrors };
    throw e;
  }
  revalidatePath("/dogs");
  if (!id) redirect(`/admin/breeders/${saved.id}?created=1`);
  return { ok: true, message: "Breeder saved." };
}

export async function deleteBreederAction(id: string): Promise<ActionState> {
  const staff = await getStaff();
  if (!staff) return { error: "Your session has expired. Please sign in again." };
  if (!isUuid(id)) return { error: "Invalid breeder." };
  try { await deleteBreederRecord(staff.supabase, id); }
  catch (e) { if (e instanceof AdminError) return { error: e.message }; throw e; }
  revalidatePath("/dogs");
  redirect("/admin/breeders?deleted=1");
}

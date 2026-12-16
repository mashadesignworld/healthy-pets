"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getStaff } from "@/lib/auth/session";
import { AdminError } from "@/lib/admin/ops";
import { deleteGroomingRecord, deleteProgrammeRecord, deleteTrainerRecord, saveGroomingRecord, saveProgrammeRecord, saveTrainerRecord, SINGLE_IMAGE } from "@/lib/admin/ops-content";
import { isUuid } from "@/lib/admin/queries";
import { text, type ActionState } from "@/lib/admin/form";
import { parseGroomingForm, parseProgrammeForm, parseTrainerForm } from "@/lib/admin/parse";

const NO_SESSION = { error: "Your session has expired. Please sign in again." } as const;
const refresh = () => { revalidatePath("/grooming"); revalidatePath("/training"); revalidatePath("/about"); };

async function guard<T>(fn: () => Promise<T>): Promise<{ value: T } | ActionState> {
  try { return { value: await fn() }; }
  catch (e) { if (e instanceof AdminError) return { error: e.message, fieldErrors: e.fieldErrors }; throw e; }
}

/* ---------------- grooming ---------------- */
export async function saveGroomingAction(fd: FormData): Promise<ActionState> {
  const staff = await getStaff(); if (!staff) return NO_SESSION;
  const id = text(fd, "id") || undefined; if (id && !isUuid(id)) return { error: "Invalid service." };
  const parsed = parseGroomingForm(fd);
  if (!parsed.ok) return { error: parsed.error, fieldErrors: parsed.fieldErrors };
  const r = await guard(() => saveGroomingRecord(staff.supabase, parsed.data, id)); if (!("value" in r)) return r;
  refresh();
  if (!id) redirect(`/admin/grooming/${r.value.id}?created=1`);
  return { ok: true, message: "Service saved." };
}
export async function deleteGroomingAction(id: string): Promise<ActionState> {
  const staff = await getStaff(); if (!staff) return NO_SESSION; if (!isUuid(id)) return { error: "Invalid service." };
  const { data } = await staff.supabase.from("grooming_services").select("image_path").eq("id", id).maybeSingle();
  const r = await guard(() => deleteGroomingRecord(staff.supabase, id)); if (!("value" in r)) return r;
  if (data?.image_path) await staff.supabase.storage.from(SINGLE_IMAGE.grooming.bucket).remove([data.image_path]);
  refresh(); redirect("/admin/grooming?deleted=1");
}

/* ---------------- training ---------------- */
export async function saveProgrammeAction(fd: FormData): Promise<ActionState> {
  const staff = await getStaff(); if (!staff) return NO_SESSION;
  const id = text(fd, "id") || undefined; if (id && !isUuid(id)) return { error: "Invalid programme." };
  const parsed = parseProgrammeForm(fd);
  if (!parsed.ok) return { error: parsed.error, fieldErrors: parsed.fieldErrors };
  const r = await guard(() => saveProgrammeRecord(staff.supabase, parsed.data, id)); if (!("value" in r)) return r;
  refresh();
  if (!id) redirect(`/admin/training/${r.value.id}?created=1`);
  return { ok: true, message: "Programme saved." };
}
export async function deleteProgrammeAction(id: string): Promise<ActionState> {
  const staff = await getStaff(); if (!staff) return NO_SESSION; if (!isUuid(id)) return { error: "Invalid programme." };
  const { data } = await staff.supabase.from("training_programmes").select("image_path").eq("id", id).maybeSingle();
  const r = await guard(() => deleteProgrammeRecord(staff.supabase, id)); if (!("value" in r)) return r;
  if (data?.image_path) await staff.supabase.storage.from(SINGLE_IMAGE.programme.bucket).remove([data.image_path]);
  refresh(); redirect("/admin/training?deleted=1");
}

/* ---------------- trainers ---------------- */
export async function saveTrainerAction(fd: FormData): Promise<ActionState> {
  const staff = await getStaff(); if (!staff) return NO_SESSION;
  const id = text(fd, "id") || undefined; if (id && !isUuid(id)) return { error: "Invalid person." };
  const parsed = parseTrainerForm(fd);
  if (!parsed.ok) return { error: parsed.error, fieldErrors: parsed.fieldErrors };
  const r = await guard(() => saveTrainerRecord(staff.supabase, parsed.data, id)); if (!("value" in r)) return r;
  refresh();
  if (!id) redirect(`/admin/trainers/${r.value.id}?created=1`);
  return { ok: true, message: "Saved." };
}
export async function deleteTrainerAction(id: string): Promise<ActionState> {
  const staff = await getStaff(); if (!staff) return NO_SESSION; if (!isUuid(id)) return { error: "Invalid person." };
  const { data } = await staff.supabase.from("trainers").select("photo_path").eq("id", id).maybeSingle();
  const r = await guard(() => deleteTrainerRecord(staff.supabase, id)); if (!("value" in r)) return r;
  if (data?.photo_path) await staff.supabase.storage.from(SINGLE_IMAGE.trainer.bucket).remove([data.photo_path]);
  refresh(); redirect("/admin/trainers?deleted=1");
}

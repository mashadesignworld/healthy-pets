"use server";

import { revalidatePath } from "next/cache";
import { getStaff } from "@/lib/auth/session";
import { AdminError } from "@/lib/admin/ops";
import { addGalleryEntry, removeGalleryEntry, saveSettingsRecord, setUserRole, updateUserName } from "@/lib/admin/ops-content";
import { isUuid } from "@/lib/admin/queries";
import type { ActionState } from "@/lib/admin/form";
import { parseSettingsForm } from "@/lib/admin/parse";
import { BUCKETS } from "@/lib/supabase/storage";

const NO_SESSION = { error: "Your session has expired. Please sign in again." } as const;
const NOT_ADMIN = { error: "Only an administrator can do that." } as const;

async function admin() { const s = await getStaff(); return s?.role === "admin" ? s : null; }

export async function saveSettingsAction(fd: FormData): Promise<ActionState> {
  const staff = await getStaff(); if (!staff) return NO_SESSION; if (staff.role !== "admin") return NOT_ADMIN;
  const parsed = parseSettingsForm(fd);
  if (!parsed.ok) return { error: parsed.error, fieldErrors: parsed.fieldErrors };
  try { await saveSettingsRecord(staff.supabase, parsed.data); }
  catch (e) { if (e instanceof AdminError) return { error: e.message }; throw e; }
  revalidatePath("/", "layout");            // the footer, WhatsApp buttons and contact page read these
  return { ok: true, message: "Settings saved. The website updates within a minute." };
}

export async function addGroomingPairAction(before: string, after: string, caption: string): Promise<ActionState> {
  const staff = await admin(); if (!staff) return (await getStaff()) ? NOT_ADMIN : NO_SESSION;
  try { await addGalleryEntry(staff.supabase, "grooming_gallery", { before, after, caption }); }
  catch (e) { if (e instanceof AdminError) return { error: e.message }; throw e; }
  revalidatePath("/grooming"); revalidatePath("/admin/settings");
  return { ok: true };
}

export async function addTrainingPhotoAction(path: string, caption: string): Promise<ActionState> {
  const staff = await admin(); if (!staff) return (await getStaff()) ? NOT_ADMIN : NO_SESSION;
  try { await addGalleryEntry(staff.supabase, "training_gallery", { path, caption }); }
  catch (e) { if (e instanceof AdminError) return { error: e.message }; throw e; }
  revalidatePath("/training"); revalidatePath("/admin/settings");
  return { ok: true };
}

export async function removeGalleryItemAction(kind: string, index: number): Promise<ActionState> {
  const staff = await admin(); if (!staff) return (await getStaff()) ? NOT_ADMIN : NO_SESSION;
  if (kind !== "grooming_gallery" && kind !== "training_gallery") return { error: "Invalid request." };
  try {
    const paths = await removeGalleryEntry(staff.supabase, kind, index);
    if (paths.length) await staff.supabase.storage.from(BUCKETS.site).remove(paths);
  } catch (e) { if (e instanceof AdminError) return { error: e.message }; throw e; }
  revalidatePath("/grooming"); revalidatePath("/training"); revalidatePath("/admin/settings");
  return { ok: true };
}

export async function setUserRoleAction(targetId: string, role: string): Promise<ActionState> {
  const staff = await admin(); if (!staff) return (await getStaff()) ? NOT_ADMIN : NO_SESSION;
  if (!isUuid(targetId) || !["customer", "editor", "admin"].includes(role)) return { error: "Invalid request." };
  try { await setUserRole(staff.supabase, staff.userId, targetId, role as "customer" | "editor" | "admin"); }
  catch (e) { if (e instanceof AdminError) return { error: e.message }; throw e; }
  revalidatePath("/admin/users");
  return { ok: true };
}

export async function renameUserAction(targetId: string, fullName: string): Promise<ActionState> {
  const staff = await admin(); if (!staff) return (await getStaff()) ? NOT_ADMIN : NO_SESSION;
  if (!isUuid(targetId)) return { error: "Invalid request." };
  try { await updateUserName(staff.supabase, targetId, fullName); }
  catch (e) { if (e instanceof AdminError) return { error: e.message }; throw e; }
  revalidatePath("/admin/users");
  return { ok: true };
}

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getStaff } from "@/lib/auth/session";
import { AdminError } from "@/lib/admin/ops";
import { deleteEnquiryRecord, setEnquiryStatus } from "@/lib/admin/ops-content";
import { isUuid } from "@/lib/admin/queries";
import type { ActionState } from "@/lib/admin/form";

export async function setMessageStatusAction(id: string, status: string): Promise<ActionState> {
  const staff = await getStaff(); if (!staff) return { error: "Your session has expired. Please sign in again." };
  if (!isUuid(id) || !["new", "read", "handled"].includes(status)) return { error: "Invalid request." };
  try { await setEnquiryStatus(staff.supabase, id, status as "new" | "read" | "handled"); }
  catch (e) { if (e instanceof AdminError) return { error: e.message }; throw e; }
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteMessageAction(id: string): Promise<ActionState> {
  const staff = await getStaff(); if (!staff) return { error: "Your session has expired. Please sign in again." };
  if (!isUuid(id)) return { error: "Invalid request." };
  try { await deleteEnquiryRecord(staff.supabase, id); }
  catch (e) { if (e instanceof AdminError) return { error: e.message }; throw e; }
  revalidatePath("/admin", "layout");
  redirect("/admin/messages?deleted=1");
}

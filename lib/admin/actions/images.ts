"use server";

import { revalidatePath } from "next/cache";
import { getStaff } from "@/lib/auth/session";
import { AdminError, deleteImageRecord, moveImage, registerImageRecord, setPrimaryImage, setPublished, updateImageAlt, type ImageEntity } from "@/lib/admin/ops";
import { isUuid } from "@/lib/admin/queries";
import type { ActionState } from "@/lib/admin/form";
import { BUCKETS } from "@/lib/supabase/storage";
import { setSingleImage, SINGLE_IMAGE, type SingleImageKind } from "@/lib/admin/ops-content";

const bucketFor = (entity: ImageEntity) => (entity === "dog" ? BUCKETS.dogs : BUCKETS.products);
const refresh = (entity: ImageEntity) => { revalidatePath("/"); revalidatePath(entity === "dog" ? "/dogs" : "/shop"); };
const isEntity = (v: string): v is ImageEntity => v === "dog" || v === "product";

async function run(fn: (sb: NonNullable<Awaited<ReturnType<typeof getStaff>>>["supabase"]) => Promise<void>, entity: ImageEntity): Promise<ActionState> {
  const staff = await getStaff();
  if (!staff) return { error: "Your session has expired. Please sign in again." };
  try { await fn(staff.supabase); }
  catch (e) { if (e instanceof AdminError) return { error: e.message }; throw e; }
  refresh(entity);
  return { ok: true };
}

export async function registerImageAction(entity: string, entityId: string, path: string, alt: string): Promise<ActionState> {
  if (!isEntity(entity) || !isUuid(entityId)) return { error: "Invalid request." };
  return run((sb) => registerImageRecord(sb, entity, entityId, path, alt.trim().slice(0, 200) || null), entity);
}

export async function setPrimaryImageAction(entity: string, imageId: string): Promise<ActionState> {
  if (!isEntity(entity) || !isUuid(imageId)) return { error: "Invalid request." };
  return run((sb) => setPrimaryImage(sb, entity, imageId), entity);
}

export async function moveImageAction(entity: string, imageId: string, direction: string): Promise<ActionState> {
  if (!isEntity(entity) || !isUuid(imageId) || (direction !== "left" && direction !== "right")) return { error: "Invalid request." };
  return run((sb) => moveImage(sb, entity, imageId, direction), entity);
}

export async function updateImageAltAction(entity: string, imageId: string, alt: string): Promise<ActionState> {
  if (!isEntity(entity) || !isUuid(imageId)) return { error: "Invalid request." };
  return run((sb) => updateImageAlt(sb, entity, imageId, alt), entity);
}

export async function deleteImageAction(entity: string, imageId: string): Promise<ActionState> {
  if (!isEntity(entity) || !isUuid(imageId)) return { error: "Invalid request." };
  return run(async (sb) => {
    const path = await deleteImageRecord(sb, entity, imageId);
    const { error } = await sb.storage.from(bucketFor(entity)).remove([path]);
    if (error) console.error("[admin:image:storage-remove]", error.message);   // the row is gone; a stray file is harmless
  }, entity);
}

export async function togglePublishedAction(table: string, id: string, value: boolean): Promise<ActionState> {
  if ((table !== "dogs" && table !== "products") || !isUuid(id)) return { error: "Invalid request." };
  const entity: ImageEntity = table === "dogs" ? "dog" : "product";
  return run((sb) => setPublished(sb, table, id, value), entity);
}

const SINGLE_PUBLIC_PAGES: Record<SingleImageKind, string[]> = { grooming: ["/grooming"], programme: ["/training"], trainer: ["/training", "/about"], post: ["/blog", "/"] };

/** path = null removes the image. The previous file (if any) is deleted from storage. */
export async function setSingleImageAction(kind: string, id: string, path: string | null): Promise<ActionState> {
  if (!(kind in SINGLE_IMAGE) || !isUuid(id)) return { error: "Invalid request." };
  const k = kind as SingleImageKind;
  const staff = await getStaff();
  if (!staff) return { error: "Your session has expired. Please sign in again." };
  try {
    const old = await setSingleImage(staff.supabase, k, id, path);
    if (old) await staff.supabase.storage.from(SINGLE_IMAGE[k].bucket).remove([old]);
  } catch (e) { if (e instanceof AdminError) return { error: e.message }; throw e; }
  SINGLE_PUBLIC_PAGES[k].forEach((p) => revalidatePath(p));
  return { ok: true };
}

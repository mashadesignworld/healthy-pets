"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getStaff } from "@/lib/auth/session";
import { AdminError } from "@/lib/admin/ops";
import {
  deleteBlogCategoryRecord, deleteBlogPostRecord, deleteProductCategoryRecord, saveBlogCategoryRecord, saveBlogPostRecord, saveProductCategoryRecord, SINGLE_IMAGE,
} from "@/lib/admin/ops-content";
import { isUuid } from "@/lib/admin/queries";
import { text, type ActionState } from "@/lib/admin/form";
import { parseBlogCategoryForm, parsePostForm, parseProductCategoryForm } from "@/lib/admin/parse";

const NO_SESSION = { error: "Your session has expired. Please sign in again." } as const;
const refreshBlog = () => { revalidatePath("/"); revalidatePath("/blog"); revalidatePath("/sitemap.xml"); };
const refreshShop = () => { revalidatePath("/"); revalidatePath("/shop"); revalidatePath("/dog-food"); };

async function guard<T>(fn: () => Promise<T>): Promise<{ value: T } | ActionState> {
  try { return { value: await fn() }; }
  catch (e) { if (e instanceof AdminError) return { error: e.message, fieldErrors: e.fieldErrors }; throw e; }
}

export async function savePostAction(fd: FormData): Promise<ActionState> {
  const staff = await getStaff(); if (!staff) return NO_SESSION;
  const id = text(fd, "id") || undefined; if (id && !isUuid(id)) return { error: "Invalid article." };
  const parsed = parsePostForm(fd);
  if (!parsed.ok) return { error: parsed.error, fieldErrors: parsed.fieldErrors };
  const r = await guard(() => saveBlogPostRecord(staff.supabase, parsed.data, id)); if (!("value" in r)) return r;
  refreshBlog(); revalidatePath(`/blog/${r.value.slug}`);
  if (!id) redirect(`/admin/blog/${r.value.id}?created=1`);
  return { ok: true, message: parsed.data.status === "published" ? "Article saved and published." : "Draft saved." };
}

export async function deletePostAction(id: string): Promise<ActionState> {
  const staff = await getStaff(); if (!staff) return NO_SESSION; if (!isUuid(id)) return { error: "Invalid article." };
  const { data } = await staff.supabase.from("blog_posts").select("cover_image_path").eq("id", id).maybeSingle();
  const r = await guard(() => deleteBlogPostRecord(staff.supabase, id)); if (!("value" in r)) return r;
  if (data?.cover_image_path) await staff.supabase.storage.from(SINGLE_IMAGE.post.bucket).remove([data.cover_image_path]);
  refreshBlog(); redirect("/admin/blog?deleted=1");
}

export async function saveBlogCategoryAction(fd: FormData): Promise<ActionState> {
  const staff = await getStaff(); if (!staff) return NO_SESSION;
  const id = text(fd, "id") || undefined; if (id && !isUuid(id)) return { error: "Invalid category." };
  const parsed = parseBlogCategoryForm(fd);
  if (!parsed.ok) return { error: parsed.error, fieldErrors: parsed.fieldErrors };
  const r = await guard(() => saveBlogCategoryRecord(staff.supabase, parsed.data, id)); if (!("value" in r)) return r;
  refreshBlog(); revalidatePath("/admin/blog/categories");
  return { ok: true, message: id ? "Category saved." : "Category added." };
}
export async function deleteBlogCategoryAction(id: string): Promise<ActionState> {
  const staff = await getStaff(); if (!staff) return NO_SESSION; if (!isUuid(id)) return { error: "Invalid category." };
  const r = await guard(() => deleteBlogCategoryRecord(staff.supabase, id)); if (!("value" in r)) return r;
  refreshBlog(); revalidatePath("/admin/blog/categories");
  return { ok: true };
}

export async function saveProductCategoryAction(fd: FormData): Promise<ActionState> {
  const staff = await getStaff(); if (!staff) return NO_SESSION;
  const id = text(fd, "id") || undefined; if (id && !isUuid(id)) return { error: "Invalid category." };
  const parsed = parseProductCategoryForm(fd);
  if (!parsed.ok) return { error: parsed.error, fieldErrors: parsed.fieldErrors };
  const r = await guard(() => saveProductCategoryRecord(staff.supabase, parsed.data, id)); if (!("value" in r)) return r;
  refreshShop(); revalidatePath("/admin/categories");
  return { ok: true, message: id ? "Category saved." : "Category added." };
}
export async function deleteProductCategoryAction(id: string): Promise<ActionState> {
  const staff = await getStaff(); if (!staff) return NO_SESSION; if (!isUuid(id)) return { error: "Invalid category." };
  const r = await guard(() => deleteProductCategoryRecord(staff.supabase, id)); if (!("value" in r)) return r;
  refreshShop(); revalidatePath("/admin/categories");
  return { ok: true };
}

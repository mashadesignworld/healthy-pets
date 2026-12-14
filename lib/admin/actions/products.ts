"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getStaff } from "@/lib/auth/session";
import { AdminError, deleteProductRecord, deleteVariantRecord, saveProductRecord, saveVariantRecord } from "@/lib/admin/ops";
import { isUuid } from "@/lib/admin/queries";
import { bool, fieldErrors, firstError, intOrNull, numOrNull, text, type ActionState } from "@/lib/admin/form";
import { variantSchema } from "@/lib/validations/admin";
import { parseProductForm } from "@/lib/admin/parse";
import { BUCKETS } from "@/lib/supabase/storage";

const refreshPublic = (slug?: string) => {
  revalidatePath("/"); revalidatePath("/shop"); revalidatePath("/dog-food"); revalidatePath("/sitemap.xml");
  if (slug) revalidatePath(`/shop/${slug}`);
};

export async function saveProductAction(formData: FormData): Promise<ActionState> {
  const staff = await getStaff();
  if (!staff) return { error: "Your session has expired. Please sign in again." };
  const id = text(formData, "id") || undefined;
  if (id && !isUuid(id)) return { error: "Invalid product." };

  const parsed = parseProductForm(formData);
  if (!parsed.ok) return { error: parsed.error, fieldErrors: parsed.fieldErrors };

  let saved: { id: string; slug: string };
  try {
    saved = await saveProductRecord(staff.supabase, parsed.data, id);
  } catch (e) {
    if (e instanceof AdminError) return { error: e.message, fieldErrors: e.fieldErrors };
    throw e;
  }
  refreshPublic(saved.slug);
  if (!id) redirect(`/admin/products/${saved.id}?created=1`);
  return { ok: true, message: "Product saved." };
}

export async function deleteProductAction(id: string): Promise<ActionState> {
  const staff = await getStaff();
  if (!staff) return { error: "Your session has expired. Please sign in again." };
  if (!isUuid(id)) return { error: "Invalid product." };
  try {
    const paths = await deleteProductRecord(staff.supabase, id);
    if (paths.length) await staff.supabase.storage.from(BUCKETS.products).remove(paths);
  } catch (e) {
    if (e instanceof AdminError) return { error: e.message };
    throw e;
  }
  refreshPublic();
  redirect("/admin/products?deleted=1");
}

export async function saveVariantAction(formData: FormData): Promise<ActionState> {
  const staff = await getStaff();
  if (!staff) return { error: "Your session has expired. Please sign in again." };
  const productId = text(formData, "product_id"), variantId = text(formData, "variant_id") || undefined;
  if (!isUuid(productId) || (variantId && !isUuid(variantId))) return { error: "Invalid option." };

  const parsed = variantSchema.safeParse({
    name: text(formData, "name"), sku: text(formData, "sku"), price_kes: numOrNull(formData, "price_kes"),
    availability: text(formData, "availability"), sort_order: Number(text(formData, "sort_order") || 0), is_active: bool(formData, "is_active"),
  });
  if (!parsed.success) { const fe = fieldErrors(parsed.error); return { error: firstError(fe), fieldErrors: fe }; }
  try {
    await saveVariantRecord(staff.supabase, productId, parsed.data, variantId);
  } catch (e) {
    if (e instanceof AdminError) return { error: e.message, fieldErrors: e.fieldErrors };
    throw e;
  }
  refreshPublic();
  revalidatePath(`/admin/products/${productId}`);
  return { ok: true, message: variantId ? "Option saved." : "Option added." };
}

export async function deleteVariantAction(productId: string, variantId: string): Promise<ActionState> {
  const staff = await getStaff();
  if (!staff) return { error: "Your session has expired. Please sign in again." };
  if (!isUuid(productId) || !isUuid(variantId)) return { error: "Invalid option." };
  try { await deleteVariantRecord(staff.supabase, productId, variantId); }
  catch (e) { if (e instanceof AdminError) return { error: e.message }; throw e; }
  refreshPublic();
  revalidatePath(`/admin/products/${productId}`);
  return { ok: true };
}

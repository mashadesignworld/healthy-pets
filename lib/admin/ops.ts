/**
 * Database operations used by the admin area.
 * Each function takes the signed-in user's Supabase client, so Row Level Security decides what is allowed.
 * (They are plain functions so they can be tested against the real database rules.)
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { slugify } from "@/lib/utils/slug";
import type { BreederInput, DogInput, ProductInput, VariantInput } from "@/lib/validations/admin";

export class AdminError extends Error {
  constructor(message: string, public fieldErrors: Record<string, string> = {}) {
    super(message);
  }
}

type DbError = { code?: string; message: string; details?: string | null };

export function fail(error: DbError, context: string): never {
  const blob = `${error.message} ${error.details ?? ""}`;
  if (error.code === "23505") {
    if (/slug/i.test(blob)) throw new AdminError("That web address (slug) is already used. Choose a different one.", { slug: "Already used. Choose a different one." });
    if (/sku/i.test(blob)) throw new AdminError("That SKU is already used by another item.", { sku: "Already used" });
    throw new AdminError("A record with these details already exists.");
  }
  if (error.code === "42501") throw new AdminError("You don’t have permission to do that.");
  if (error.code === "23514") {
    if (/verified_has_notes/.test(blob)) throw new AdminError("A breeder can only be verified with verification notes.", { verification_notes: "Required to verify" });
    if (/vaccination_needs_details/.test(blob)) throw new AdminError("Vaccination details are required when vaccination is documented.", { vaccination_details: "Required" });
    if (/health_check_needs_details/.test(blob)) throw new AdminError("Health check details are required when it is documented.", { health_check_details: "Required" });
    throw new AdminError("Some values are not allowed. Check the form and try again.");
  }
  console.error(`[admin:${context}]`, error.message);
  throw new AdminError("Something went wrong while saving. Please try again.");
}

/** Insert with the chosen slug; if the slug was auto-made from the name, try -2, -3... when it is taken. */
export async function insertWithSlug(
  sb: SupabaseClient, table: string, base: string, autoSlug: boolean, payload: Record<string, unknown>, context: string,
): Promise<{ id: string; slug: string }> {
  for (let n = 1; n <= 8; n++) {
    const candidate = n === 1 ? base : `${base}-${n}`;
    const { data, error } = await sb.from(table).insert({ ...payload, slug: candidate }).select("id, slug").single();
    if (!error) return data as { id: string; slug: string };
    if (!(autoSlug && error.code === "23505" && /slug/i.test(`${error.message} ${error.details ?? ""}`))) fail(error, context);
  }
  throw new AdminError("Could not create a unique web address. Please type one in the Web address field.", { slug: "Please choose one" });
}

/* ------------------------------------------------------------------ dogs */

export async function saveDogRecord(sb: SupabaseClient, input: DogInput, id?: string): Promise<{ id: string; slug: string }> {
  const { slug, ...rest } = input;
  if (!id) {
    const base = slug || slugify(`${input.name}-${input.breed}`) || "dog";
    return insertWithSlug(sb, "dogs", base, !slug, rest, "dog:create");
  }
  const { data, error } = await sb.from("dogs").update({ ...rest, ...(slug ? { slug } : {}) }).eq("id", id).select("id, slug").maybeSingle();
  if (error) fail(error, "dog:update");
  if (!data) throw new AdminError("That dog could not be found (it may have been deleted).");
  return data as { id: string; slug: string };
}

/** Deletes the dog (its image rows cascade) and returns the storage paths so the files can be removed too. */
export async function deleteDogRecord(sb: SupabaseClient, id: string): Promise<string[]> {
  const { data: imgs } = await sb.from("dog_images").select("storage_path").eq("dog_id", id);
  const { error, count } = await sb.from("dogs").delete({ count: "exact" }).eq("id", id);
  if (error) fail(error, "dog:delete");
  if (!count) throw new AdminError("That dog could not be deleted (not found, or not allowed).");
  return (imgs ?? []).map((i: { storage_path: string }) => i.storage_path);
}

/* ------------------------------------------------------------------ products */

export async function saveProductRecord(sb: SupabaseClient, input: ProductInput, id?: string): Promise<{ id: string; slug: string }> {
  const { slug, ...rest } = input;
  if (!id) {
    const base = slug || slugify(input.name) || "product";
    return insertWithSlug(sb, "products", base, !slug, rest, "product:create");
  }
  const { data, error } = await sb.from("products").update({ ...rest, ...(slug ? { slug } : {}) }).eq("id", id).select("id, slug").maybeSingle();
  if (error) fail(error, "product:update");
  if (!data) throw new AdminError("That product could not be found (it may have been deleted).");
  return data as { id: string; slug: string };
}

export async function deleteProductRecord(sb: SupabaseClient, id: string): Promise<string[]> {
  const { data: imgs } = await sb.from("product_images").select("storage_path").eq("product_id", id);
  const { error, count } = await sb.from("products").delete({ count: "exact" }).eq("id", id);
  if (error) fail(error, "product:delete");
  if (!count) throw new AdminError("That product could not be deleted (not found, or not allowed).");
  return (imgs ?? []).map((i: { storage_path: string }) => i.storage_path);
}

export async function saveVariantRecord(sb: SupabaseClient, productId: string, input: VariantInput, variantId?: string): Promise<void> {
  if (!variantId) {
    const { error } = await sb.from("product_variants").insert({ ...input, product_id: productId });
    if (error) {
      if (error.code === "23505" && /product_id.*name|name/i.test(`${error.message} ${error.details ?? ""}`) && !/sku/i.test(`${error.message} ${error.details ?? ""}`))
        throw new AdminError("This product already has an option with that name.", { name: "Already used" });
      fail(error, "variant:create");
    }
    return;
  }
  const { data, error } = await sb.from("product_variants").update(input).eq("id", variantId).eq("product_id", productId).select("id").maybeSingle();
  if (error) fail(error, "variant:update");
  if (!data) throw new AdminError("That option could not be found.");
}

export async function deleteVariantRecord(sb: SupabaseClient, productId: string, variantId: string): Promise<void> {
  const { error } = await sb.from("product_variants").delete().eq("id", variantId).eq("product_id", productId);
  if (error) fail(error, "variant:delete");
}

/* ------------------------------------------------------------------ breeders */

export async function saveBreederRecord(sb: SupabaseClient, input: BreederInput, opts: { isAdmin: boolean }, id?: string): Promise<{ id: string }> {
  const { phone, email, address, internal_notes, is_verified, verification_notes, ...core } = input;
  // Only admins may change verification. For everyone else the fields are left out entirely.
  const payload = opts.isAdmin ? { ...core, is_verified, verification_notes } : core;

  let breederId = id;
  if (!id) {
    const { data, error } = await sb.from("breeders").insert(payload).select("id").single();
    if (error) fail(error, "breeder:create");
    breederId = (data as { id: string }).id;
  } else {
    const { data, error } = await sb.from("breeders").update(payload).eq("id", id).select("id").maybeSingle();
    if (error) fail(error, "breeder:update");
    if (!data) throw new AdminError("That breeder could not be found.");
  }
  const { error: cErr } = await sb.from("breeder_contacts").upsert({ breeder_id: breederId, phone, email, address, internal_notes }, { onConflict: "breeder_id" });
  if (cErr) fail(cErr, "breeder:contacts");
  return { id: breederId as string };
}

export async function deleteBreederRecord(sb: SupabaseClient, id: string): Promise<void> {
  const { error, count } = await sb.from("breeders").delete({ count: "exact" }).eq("id", id);
  if (error) fail(error, "breeder:delete");
  if (!count) throw new AdminError("That breeder could not be deleted (not found, or not allowed).");
}

/* ------------------------------------------------------------------ images */

export type ImageEntity = "dog" | "product";
const ENT = {
  dog:     { table: "dog_images",     fk: "dog_id",     rpc: "set_primary_dog_image" },
  product: { table: "product_images", fk: "product_id", rpc: "set_primary_product_image" },
} as const;

const PATH_RE = /^[0-9a-f-]{36}\/[A-Za-z0-9._-]{1,120}$/i;

export async function registerImageRecord(sb: SupabaseClient, entity: ImageEntity, entityId: string, path: string, alt: string | null): Promise<void> {
  const e = ENT[entity];
  if (!PATH_RE.test(path) || !path.toLowerCase().startsWith(`${entityId.toLowerCase()}/`) || !/\.(jpe?g|png|webp|avif)$/i.test(path))
    throw new AdminError("That image path is not valid.");

  const { data: existing, error: qErr } = await sb.from(e.table).select("sort_order, is_primary").eq(e.fk, entityId);
  if (qErr) fail(qErr, "image:list");
  const rows = (existing ?? []) as { sort_order: number; is_primary: boolean }[];
  const sort = rows.length ? Math.max(...rows.map((r) => r.sort_order)) + 1 : 0;

  const row = { [e.fk]: entityId, storage_path: path, alt_text: alt, sort_order: sort };
  let { error } = await sb.from(e.table).insert({ ...row, is_primary: !rows.some((r) => r.is_primary) });
  // Two uploads finishing together can both try to be the main photo; retry as a normal photo.
  if (error?.code === "23505") ({ error } = await sb.from(e.table).insert({ ...row, is_primary: false }));
  if (error) fail(error, "image:insert");
}

export async function setPrimaryImage(sb: SupabaseClient, entity: ImageEntity, imageId: string): Promise<void> {
  const { error } = await sb.rpc(ENT[entity].rpc, { p_image_id: imageId });
  if (error) fail(error, "image:primary");
}

export async function updateImageAlt(sb: SupabaseClient, entity: ImageEntity, imageId: string, alt: string): Promise<void> {
  const { error } = await sb.from(ENT[entity].table).update({ alt_text: alt.trim().slice(0, 200) || null }).eq("id", imageId);
  if (error) fail(error, "image:alt");
}

/** Deletes the image row and returns its storage path. If it was the main photo, the next photo becomes main. */
export async function deleteImageRecord(sb: SupabaseClient, entity: ImageEntity, imageId: string): Promise<string> {
  const e = ENT[entity];
  const { data: img, error: gErr } = await sb.from(e.table).select(`storage_path, is_primary, ${e.fk}`).eq("id", imageId).maybeSingle();
  if (gErr) fail(gErr, "image:get");
  if (!img) throw new AdminError("That image could not be found.");
  const row = img as unknown as Record<string, unknown>;
  const { error } = await sb.from(e.table).delete().eq("id", imageId);
  if (error) fail(error, "image:delete");
  if (row.is_primary) {
    const { data: next } = await sb.from(e.table).select("id").eq(e.fk, row[e.fk] as string).order("sort_order").limit(1);
    if (next?.[0]) await setPrimaryImage(sb, entity, (next[0] as { id: string }).id);
  }
  return row.storage_path as string;
}

export async function moveImage(sb: SupabaseClient, entity: ImageEntity, imageId: string, direction: "left" | "right"): Promise<void> {
  const e = ENT[entity];
  const { data: img } = await sb.from(e.table).select(`id, ${e.fk}`).eq("id", imageId).maybeSingle();
  if (!img) throw new AdminError("That image could not be found.");
  const parent = (img as unknown as Record<string, string>)[e.fk];
  const { data: all, error } = await sb.from(e.table).select("id, sort_order").eq(e.fk, parent).order("sort_order").order("created_at");
  if (error) fail(error, "image:order");
  const ids = ((all ?? []) as { id: string }[]).map((r) => r.id);
  const i = ids.indexOf(imageId), j = direction === "left" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];
  for (let n = 0; n < ids.length; n++) {
    const { error: uErr } = await sb.from(e.table).update({ sort_order: n }).eq("id", ids[n]);
    if (uErr) fail(uErr, "image:order");
  }
}

/* ------------------------------------------------------------------ quick toggles */

export async function setPublished(sb: SupabaseClient, table: "dogs" | "products", id: string, value: boolean): Promise<void> {
  const { error } = await sb.from(table).update({ is_published: value }).eq("id", id);
  if (error) fail(error, `${table}:publish`);
}

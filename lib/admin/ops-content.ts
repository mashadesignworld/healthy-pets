/**
 * Database operations for services, training, trainers, blog, categories, messages, settings and staff.
 * Like ops.ts, they run with the signed-in user's client so Row Level Security decides what is allowed.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { BUCKETS } from "@/lib/supabase/storage";
import { slugify } from "@/lib/utils/slug";
import { AdminError, fail, insertWithSlug } from "./ops";
import type { BlogCategoryInput, BlogPostInput, CategoryInput, GroomingInput, ProgrammeInput, SettingsInput, TrainerInput } from "@/lib/validations/admin-content";

type Saved = { id: string; slug: string };

async function updateBySlugTable(sb: SupabaseClient, table: string, id: string, payload: Record<string, unknown>, slug: string, context: string): Promise<Saved> {
  const { data, error } = await sb.from(table).update({ ...payload, ...(slug ? { slug } : {}) }).eq("id", id).select("id, slug").maybeSingle();
  if (error) fail(error, context);
  if (!data) throw new AdminError("That item could not be found (it may have been deleted).");
  return data as Saved;
}

async function deleteRow(sb: SupabaseClient, table: string, id: string, context: string): Promise<void> {
  const { error, count } = await sb.from(table).delete({ count: "exact" }).eq("id", id);
  if (error) fail(error, context);
  if (!count) throw new AdminError("That item could not be deleted (not found, or not allowed).");
}

/* ------------------------------------------------------------------ grooming / training / trainers */
export async function saveGroomingRecord(sb: SupabaseClient, input: GroomingInput, id?: string): Promise<Saved> {
  const { slug, ...rest } = input;
  if (!id) return insertWithSlug(sb, "grooming_services", slug || slugify(input.name) || "service", !slug, rest, "grooming:create");
  return updateBySlugTable(sb, "grooming_services", id, rest, slug, "grooming:update");
}
export const deleteGroomingRecord = (sb: SupabaseClient, id: string) => deleteRow(sb, "grooming_services", id, "grooming:delete");

export async function saveProgrammeRecord(sb: SupabaseClient, input: ProgrammeInput, id?: string): Promise<Saved> {
  const { slug, ...rest } = input;
  if (!id) return insertWithSlug(sb, "training_programmes", slug || slugify(input.name) || "programme", !slug, rest, "programme:create");
  return updateBySlugTable(sb, "training_programmes", id, rest, slug, "programme:update");
}
export const deleteProgrammeRecord = (sb: SupabaseClient, id: string) => deleteRow(sb, "training_programmes", id, "programme:delete");

export async function saveTrainerRecord(sb: SupabaseClient, input: TrainerInput, id?: string): Promise<{ id: string }> {
  if (!id) {
    const { data, error } = await sb.from("trainers").insert(input).select("id").single();
    if (error) fail(error, "trainer:create");
    return data as { id: string };
  }
  const { data, error } = await sb.from("trainers").update(input).eq("id", id).select("id").maybeSingle();
  if (error) fail(error, "trainer:update");
  if (!data) throw new AdminError("That person could not be found.");
  return data as { id: string };
}
export const deleteTrainerRecord = (sb: SupabaseClient, id: string) => deleteRow(sb, "trainers", id, "trainer:delete");

/* ------------------------------------------------------------------ blog */
export async function saveBlogPostRecord(sb: SupabaseClient, input: BlogPostInput, id?: string): Promise<Saved> {
  const { slug, publish_date, ...rest } = input;
  // A chosen publish date is read as East Africa Time. Left empty, the database stamps "now" the first time it is published.
  const published_at = publish_date ? `${publish_date}T08:00:00+03:00` : undefined;
  const payload = { ...rest, ...(published_at ? { published_at } : {}) };
  if (!id) return insertWithSlug(sb, "blog_posts", slug || slugify(input.title) || "article", !slug, payload, "post:create");
  return updateBySlugTable(sb, "blog_posts", id, payload, slug, "post:update");
}
export const deleteBlogPostRecord = (sb: SupabaseClient, id: string) => deleteRow(sb, "blog_posts", id, "post:delete");

export async function saveBlogCategoryRecord(sb: SupabaseClient, input: BlogCategoryInput, id?: string): Promise<void> {
  const { slug, ...rest } = input;
  if (!id) { await insertWithSlug(sb, "blog_categories", slug || slugify(input.name) || "category", !slug, rest, "blogcat:create"); return; }
  await updateBySlugTable(sb, "blog_categories", id, rest, slug, "blogcat:update");
}
export const deleteBlogCategoryRecord = (sb: SupabaseClient, id: string) => deleteRow(sb, "blog_categories", id, "blogcat:delete");

export async function saveProductCategoryRecord(sb: SupabaseClient, input: CategoryInput, id?: string): Promise<void> {
  const { slug, ...rest } = input;
  if (id && input.parent_id === id) throw new AdminError("A category cannot be its own parent.", { parent_id: "Choose a different parent" });
  if (!id) { await insertWithSlug(sb, "product_categories", slug || slugify(input.name) || "category", !slug, rest, "category:create"); return; }
  await updateBySlugTable(sb, "product_categories", id, rest, slug, "category:update");
}
export const deleteProductCategoryRecord = (sb: SupabaseClient, id: string) => deleteRow(sb, "product_categories", id, "category:delete");

/* ------------------------------------------------------------------ single image per record */
export const SINGLE_IMAGE = {
  grooming:  { table: "grooming_services",   column: "image_path",       bucket: BUCKETS.site },
  programme: { table: "training_programmes", column: "image_path",       bucket: BUCKETS.site },
  trainer:   { table: "trainers",            column: "photo_path",       bucket: BUCKETS.team },
  post:      { table: "blog_posts",          column: "cover_image_path", bucket: BUCKETS.blog },
} as const;
export type SingleImageKind = keyof typeof SINGLE_IMAGE;

/** Sets (or clears, with null) the one image of a record. Returns the previous path so the old file can be removed. */
export async function setSingleImage(sb: SupabaseClient, kind: SingleImageKind, id: string, path: string | null): Promise<string | null> {
  const { table, column } = SINGLE_IMAGE[kind];
  if (path !== null && (!new RegExp(`^${id}/[A-Za-z0-9._-]{1,120}$`, "i").test(path) || !/\.(jpe?g|png|webp|avif)$/i.test(path)))
    throw new AdminError("That image path is not valid.");
  const { data: before, error: gErr } = await sb.from(table).select(column).eq("id", id).maybeSingle();
  if (gErr) fail(gErr, `${kind}:image`);
  if (!before) throw new AdminError("That item could not be found.");
  const { error } = await sb.from(table).update({ [column]: path }).eq("id", id);
  if (error) fail(error, `${kind}:image`);
  const old = (before as unknown as Record<string, string | null>)[column];
  return old && old !== path ? old : null;
}

/* ------------------------------------------------------------------ messages */
export type EnquiryStatus = "new" | "read" | "handled";
export async function setEnquiryStatus(sb: SupabaseClient, id: string, status: EnquiryStatus): Promise<void> {
  const { data, error } = await sb.from("contact_enquiries").update({ status }).eq("id", id).select("id").maybeSingle();
  if (error) fail(error, "enquiry:status");
  if (!data) throw new AdminError("That message could not be found.");
}
export const deleteEnquiryRecord = (sb: SupabaseClient, id: string) => deleteRow(sb, "contact_enquiries", id, "enquiry:delete");

/* ------------------------------------------------------------------ site settings */
async function upsertSetting(sb: SupabaseClient, key: string, value: unknown) {
  const { error } = await sb.from("site_settings").upsert({ key, value }, { onConflict: "key" });
  if (error) fail(error, `settings:${key}`);
}

export async function saveSettingsRecord(sb: SupabaseClient, s: SettingsInput): Promise<void> {
  await upsertSetting(sb, "whatsapp_number", s.whatsapp_number);
  await upsertSetting(sb, "phone", s.phone);
  await upsertSetting(sb, "email", s.email);
  await upsertSetting(sb, "address", s.address);
  await upsertSetting(sb, "business_hours", s.hours);
  await upsertSetting(sb, "social_links", { facebook: s.facebook, instagram: s.instagram, tiktok: s.tiktok, youtube: s.youtube });
}

export type SettingsFormValues = { whatsapp: string; phone: string; email: string; address: string; hours: { days: string; time: string }[]; social: Record<"facebook" | "instagram" | "tiktok" | "youtube", string>; groomingGallery: { before: string; after: string; caption?: string }[]; trainingGallery: { path: string; caption?: string }[] };

export async function getSettingsForEdit(sb: SupabaseClient): Promise<SettingsFormValues> {
  const { data, error } = await sb.from("site_settings").select("key, value");
  if (error) throw error;
  const m = new Map(((data ?? []) as { key: string; value: unknown }[]).map((r) => [r.key, r.value]));
  const str = (k: string) => (typeof m.get(k) === "string" ? (m.get(k) as string) : "");
  const social = (m.get("social_links") ?? {}) as Record<string, unknown>;
  const arr = <T,>(k: string): T[] => (Array.isArray(m.get(k)) ? (m.get(k) as T[]) : []);
  const s = (k: string) => (typeof social[k] === "string" ? (social[k] as string) : "");
  return {
    whatsapp: str("whatsapp_number"), phone: str("phone"), email: str("email"), address: str("address"),
    hours: arr<{ days: string; time: string }>("business_hours"),
    social: { facebook: s("facebook"), instagram: s("instagram"), tiktok: s("tiktok"), youtube: s("youtube") },
    groomingGallery: arr("grooming_gallery"), trainingGallery: arr("training_gallery"),
  };
}

const GALLERY_PATH = /^gallery\/[0-9a-f-]{36}\.(webp|jpe?g|png|avif)$/i;
export const isGalleryPath = (p: string) => GALLERY_PATH.test(p);

type GalleryKey = "grooming_gallery" | "training_gallery";
async function readGallery<T>(sb: SupabaseClient, key: GalleryKey): Promise<T[]> {
  const { data, error } = await sb.from("site_settings").select("value").eq("key", key).maybeSingle();
  if (error) fail(error, `gallery:${key}`);
  return Array.isArray(data?.value) ? (data!.value as T[]) : [];
}

export async function addGalleryEntry(sb: SupabaseClient, key: GalleryKey, entry: { before?: string; after?: string; path?: string; caption: string }): Promise<void> {
  const paths = key === "grooming_gallery" ? [entry.before, entry.after] : [entry.path];
  if (paths.some((p) => !p || !isGalleryPath(p))) throw new AdminError("That image path is not valid.");
  const caption = entry.caption.trim().slice(0, 160);
  const item = key === "grooming_gallery" ? { before: entry.before, after: entry.after, caption } : { path: entry.path, caption };
  const current = await readGallery<unknown>(sb, key);
  if (current.length >= 24) throw new AdminError("You can have up to 24 gallery items. Remove one first.");
  await upsertSetting(sb, key, [...current, item]);
}

/** Removes one gallery entry and returns its storage paths so the files can be deleted. */
export async function removeGalleryEntry(sb: SupabaseClient, key: GalleryKey, index: number): Promise<string[]> {
  const current = await readGallery<Record<string, string>>(sb, key);
  if (!Number.isInteger(index) || index < 0 || index >= current.length) throw new AdminError("That gallery item no longer exists.");
  const [gone] = current.splice(index, 1);
  await upsertSetting(sb, key, current);
  return [gone.before, gone.after, gone.path].filter((p): p is string => Boolean(p));
}

/* ------------------------------------------------------------------ staff */
export type StaffRow = { id: string; email: string | null; full_name: string | null; role: "customer" | "editor" | "admin" };

export async function listStaff(sb: SupabaseClient): Promise<StaffRow[]> {
  const { data, error } = await sb.from("profiles").select("id, email, full_name, role").order("role").order("email");
  if (error) throw error;
  return (data ?? []) as StaffRow[];
}

export async function setUserRole(sb: SupabaseClient, actorId: string, targetId: string, role: "customer" | "editor" | "admin"): Promise<void> {
  if (actorId === targetId) throw new AdminError("You can’t change your own role. Ask another administrator.");
  const { data, error } = await sb.from("profiles").update({ role }).eq("id", targetId).select("id").maybeSingle();
  if (error) fail(error, "user:role");
  if (!data) throw new AdminError("That user could not be found.");
}

export async function updateUserName(sb: SupabaseClient, targetId: string, fullName: string): Promise<void> {
  const { error } = await sb.from("profiles").update({ full_name: fullName.trim().slice(0, 120) || null }).eq("id", targetId);
  if (error) fail(error, "user:name");
}

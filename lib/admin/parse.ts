import { fieldErrors, firstError, bool, intOrNull, numOrNull, text } from "@/lib/admin/form";
import {
  breederSchema,
  dogSchema,
  parseSpecifications,
  productSchema,
  variantSchema,
  type BreederInput,
  type DogInput,
  type ProductInput,
  type VariantInput,
} from "@/lib/validations/admin";
import {
  blogCategorySchema,
  blogPostSchema,
  categorySchema,
  groomingSchema,
  programmeSchema,
  settingsSchema,
  trainerSchema,
  type BlogCategoryInput,
  type BlogPostInput,
  type CategoryInput,
  type GroomingInput,
  type ProgrammeInput,
  type SettingsInput,
  type TrainerInput,
} from "@/lib/validations/admin-content";

export type Parsed<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors: Record<string, string> };

/* ---------------- products ---------------- */
/** Turns the product form (as the browser submits it) into validated data. */
export function parseProductForm(fd: FormData): Parsed<ProductInput> {
  const specs = parseSpecifications(String(fd.get("specifications") ?? ""));
  if (specs.error) {
    return { ok: false, error: specs.error, fieldErrors: { specifications: specs.error } };
  }

  const rawPetTypes = fd.getAll("pet_types");

  const parsed = productSchema.safeParse({
    name: text(fd, "name"),
    slug: text(fd, "slug"),
    sku: text(fd, "sku"),
    brand: text(fd, "brand"),
    category_id: text(fd, "category_id"),
    pet_types: rawPetTypes.map(String).filter((v) => v === "dog" || v === "cat"),
    short_description: text(fd, "short_description"),
    description: text(fd, "description"),
    specifications: specs.value,
    storage_instructions: text(fd, "storage_instructions"),
    price_kes: numOrNull(fd, "price_kes"),
    availability: text(fd, "availability"),
    stock_quantity: intOrNull(fd, "stock_quantity"),
    is_featured: bool(fd, "is_featured"),
    is_published: bool(fd, "is_published"),
  });

  if (!parsed.success) {
    const fe = fieldErrors(parsed.error);
    return { ok: false, error: firstError(fe), fieldErrors: fe };
  }

  return { ok: true, data: parsed.data };
}

/* ---------------- product sizes / options ---------------- */
export function parseVariantForm(fd: FormData): Parsed<VariantInput> {
  const sort = text(fd, "sort_order");
  const parsed = variantSchema.safeParse({
    name: text(fd, "name"),
    sku: text(fd, "sku"),
    price_kes: numOrNull(fd, "price_kes"),
    availability: text(fd, "availability"),
    sort_order: sort === "" ? 0 : Number(sort),
    is_active: bool(fd, "is_active"),
  });

  if (!parsed.success) {
    const fe = fieldErrors(parsed.error);
    return { ok: false, error: firstError(fe), fieldErrors: fe };
  }

  return { ok: true, data: parsed.data };
}

/* ---------------- dogs ---------------- */
export function parseDogForm(fd: FormData): Parsed<DogInput> {
  const parsed = dogSchema.safeParse({
    name: text(fd, "name"),
    slug: text(fd, "slug"),
    breed: text(fd, "breed"),
    gender: text(fd, "gender"),
    date_of_birth: text(fd, "date_of_birth"),
    listing_type: text(fd, "listing_type"),
    availability: text(fd, "availability"),
    price_kes: numOrNull(fd, "price_kes"),
    location: text(fd, "location"),
    temperament: text(fd, "temperament"),
    description: text(fd, "description"),
    vaccination_documented: bool(fd, "vaccination_documented"),
    vaccination_details: text(fd, "vaccination_details"),
    health_check_documented: bool(fd, "health_check_documented"),
    health_check_details: text(fd, "health_check_details"),
    breeder_id: text(fd, "breeder_id"),
    is_featured: bool(fd, "is_featured"),
    is_published: bool(fd, "is_published"),
  });

  if (!parsed.success) {
    const fe = fieldErrors(parsed.error);
    return { ok: false, error: firstError(fe), fieldErrors: fe };
  }

  return { ok: true, data: parsed.data };
}

/* ---------------- breeders ---------------- */
export function parseBreederForm(fd: FormData, isAdmin: boolean): Parsed<BreederInput> {
  const parsed = breederSchema.safeParse({
    name: text(fd, "name"),
    location: text(fd, "location"),
    description: text(fd, "description"),
    is_active: bool(fd, "is_active"),
    phone: text(fd, "phone"),
    email: text(fd, "email"),
    address: text(fd, "address"),
    internal_notes: text(fd, "internal_notes"),
    // Only admins may set verification. For everyone else, ignore whatever the form sent.
    is_verified: isAdmin ? bool(fd, "is_verified") : false,
    verification_notes: isAdmin ? text(fd, "verification_notes") : "",
  });

  if (!parsed.success) {
    const fe = fieldErrors(parsed.error);
    return { ok: false, error: firstError(fe), fieldErrors: fe };
  }

  if (!isAdmin) {
    // Remove the verification fields so an editor's save can never overwrite them.
    const data: Partial<BreederInput> = { ...parsed.data };
    delete data.is_verified;
    delete data.verification_notes;
    return { ok: true, data: data as BreederInput };
  }

  return { ok: true, data: parsed.data };
}

/* ---------------- blog ---------------- */
export function parsePostForm(fd: FormData): Parsed<BlogPostInput> {
  const parsed = blogPostSchema.safeParse({
    title: text(fd, "title"),
    slug: text(fd, "slug"),
    excerpt: text(fd, "excerpt"),
    content: text(fd, "content"),
    category_id: text(fd, "category_id"),
    status: text(fd, "status"),
    publish_date: text(fd, "publish_date"),
  });

  if (!parsed.success) {
    const fe = fieldErrors(parsed.error);
    return { ok: false, error: firstError(fe), fieldErrors: fe };
  }

  return { ok: true, data: parsed.data };
}

export function parseBlogCategoryForm(fd: FormData): Parsed<BlogCategoryInput> {
  const parsed = blogCategorySchema.safeParse({
    name: text(fd, "name"),
    slug: text(fd, "slug"),
    description: text(fd, "description"),
  });

  if (!parsed.success) {
    const fe = fieldErrors(parsed.error);
    return { ok: false, error: firstError(fe), fieldErrors: fe };
  }

  return { ok: true, data: parsed.data };
}

/* ---------------- product categories ---------------- */
export function parseProductCategoryForm(fd: FormData): Parsed<CategoryInput> {
  const parsed = categorySchema.safeParse({
    name: text(fd, "name"),
    slug: text(fd, "slug"),
    description: text(fd, "description"),
    parent_id: text(fd, "parent_id"),
  });

  if (!parsed.success) {
    const fe = fieldErrors(parsed.error);
    return { ok: false, error: firstError(fe), fieldErrors: fe };
  }

  return { ok: true, data: parsed.data };
}

/* ---------------- grooming, training, trainers ---------------- */
export function parseGroomingForm(fd: FormData): Parsed<GroomingInput> {
  const parsed = groomingSchema.safeParse({
    name: text(fd, "name"),
    slug: text(fd, "slug"),
    description: text(fd, "description"),
    is_active: bool(fd, "is_active"),
  });

  if (!parsed.success) {
    const fe = fieldErrors(parsed.error);
    return { ok: false, error: firstError(fe), fieldErrors: fe };
  }

  return { ok: true, data: parsed.data };
}

export function parseProgrammeForm(fd: FormData): Parsed<ProgrammeInput> {
  const parsed = programmeSchema.safeParse({
    name: text(fd, "name"),
    slug: text(fd, "slug"),
    description: text(fd, "description"),
    is_active: bool(fd, "is_active"),
  });

  if (!parsed.success) {
    const fe = fieldErrors(parsed.error);
    return { ok: false, error: firstError(fe), fieldErrors: fe };
  }

  return { ok: true, data: parsed.data };
}

export function parseTrainerForm(fd: FormData): Parsed<TrainerInput> {
  const parsed = trainerSchema.safeParse({
    name: text(fd, "name"),
    role: text(fd, "role"),
    bio: text(fd, "bio"),
    is_active: bool(fd, "is_active"),
  });

  if (!parsed.success) {
    const fe = fieldErrors(parsed.error);
    return { ok: false, error: firstError(fe), fieldErrors: fe };
  }

  return { ok: true, data: parsed.data };
}

/* ---------------- site settings ---------------- */
export function parseSettingsForm(fd: FormData): Parsed<SettingsInput> {
  // Opening hours: rows submitted as parallel fields hours_days / hours_time.
  const days = fd.getAll("hours_days").map((v) => String(v).trim());
  const times = fd.getAll("hours_time").map((v) => String(v).trim());
  const hours: { days: string; time: string }[] = [];
  for (let i = 0; i < Math.max(days.length, times.length); i++) {
    const d = days[i] ?? "";
    const t = times[i] ?? "";
    if (!d && !t) continue; // skip blank rows
    hours.push({ days: d, time: t });
  }

  const parsed = settingsSchema.safeParse({
    whatsapp_number: text(fd, "whatsapp_number"),
    phone: text(fd, "phone"),
    email: text(fd, "email"),
    address: text(fd, "address"),
    hours,
    facebook: text(fd, "facebook"),
    instagram: text(fd, "instagram"),
    tiktok: text(fd, "tiktok"),
    youtube: text(fd, "youtube"),
  });

  if (!parsed.success) {
    const fe = fieldErrors(parsed.error);
    return { ok: false, error: firstError(fe), fieldErrors: fe };
  }

  return { ok: true, data: parsed.data };
}
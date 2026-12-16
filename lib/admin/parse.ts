import { fieldErrors, firstError, bool, intOrNull, numOrNull, text } from "@/lib/admin/form";
import { parseSpecifications, productSchema, type ProductInput } from "@/lib/validations/admin";

export type Parsed<T> = { ok: true; data: T } | { ok: false; error: string; fieldErrors: Record<string, string> };

/** Turns the product form (as the browser submits it) into validated data. */
export function parseProductForm(fd: FormData): Parsed<ProductInput> {
  const specs = parseSpecifications(String(fd.get("specifications") ?? ""));
  if (specs.error) return { ok: false, error: specs.error, fieldErrors: { specifications: specs.error } };

  const rawPetTypes = fd.getAll("pet_types");
  console.log("[parseProductForm] pet_types:", rawPetTypes);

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
    console.log("[parseProductForm] fieldErrors:", fe);
    return { ok: false, error: firstError(fe), fieldErrors: fe };
  }

  return { ok: true, data: parsed.data };
}
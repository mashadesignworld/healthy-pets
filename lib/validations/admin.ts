import { z } from "zod";

const today = () => new Date().toISOString().slice(0, 10);

const slug = z.string().trim().toLowerCase().max(120)
  .refine((v) => v === "" || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v), "Use lowercase letters, numbers and hyphens only");
const opt = (max: number, label = "Text") => z.string().trim().max(max, `${label} is too long (max ${max} characters)`).transform((v) => v || null);
const price = z.number().nullable().refine((n) => n === null || (Number.isFinite(n) && n >= 0 && n < 100_000_000), "Enter a valid price (0 or more)");
const uuidOrEmpty = z.string().trim().refine((v) => v === "" || /^[0-9a-f-]{36}$/i.test(v), "Invalid selection").transform((v) => v || null);

export const dogSchema = z.object({
  name: z.string().trim().min(1, "Enter the dog’s name").max(80, "Name is too long"),
  slug,
  breed: z.string().trim().min(1, "Enter the breed").max(80, "Breed is too long"),
  gender: z.enum(["male", "female"], { message: "Choose male or female" }),
  date_of_birth: z.string().refine((v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)), "Enter the date of birth")
    .refine((v) => v <= today(), "Date of birth can’t be in the future")
    .refine((v) => v > "1995-01-01", "Date of birth is too far in the past"),
  listing_type: z.enum(["sale", "adoption"]),
  availability: z.enum(["available", "reserved", "sold", "unavailable"]),
  price_kes: price,
  location: opt(160, "Location"),
  temperament: opt(1000, "Temperament"),
  description: opt(8000, "Description"),
  vaccination_documented: z.boolean(),
  vaccination_details: opt(2000, "Vaccination details"),
  health_check_documented: z.boolean(),
  health_check_details: opt(2000, "Health check details"),
  breeder_id: uuidOrEmpty,
  is_featured: z.boolean(),
  is_published: z.boolean(),
}).superRefine((d, ctx) => {
  if (d.vaccination_documented && !d.vaccination_details)
    ctx.addIssue({ code: "custom", path: ["vaccination_details"], message: "Describe the vaccination record (what, when, who). A dog is only shown as vaccinated when it is documented." });
  if (d.health_check_documented && !d.health_check_details)
    ctx.addIssue({ code: "custom", path: ["health_check_details"], message: "Describe the health check (what, when, who). It is only shown when documented." });
});
export type DogInput = z.infer<typeof dogSchema>;

export const productSchema = z.object({
  name: z.string().trim().min(1, "Enter the product name").max(160, "Name is too long"),
  slug,
  sku: opt(60, "SKU"),
  brand: opt(80, "Brand"),
  category_id: uuidOrEmpty,
  pet_types: z.array(z.enum(["dog", "cat"])).min(1, "Choose at least one: dog or cat"),
  short_description: opt(300, "Short description"),
  description: opt(8000, "Description"),
  specifications: z.record(z.string(), z.string()),
  storage_instructions: opt(300, "Storage instructions"),
  price_kes: price,
  availability: z.enum(["in_stock", "low_stock", "out_of_stock", "on_request"]),
  stock_quantity: z.number().nullable().refine((n) => n === null || (Number.isInteger(n) && n >= 0), "Enter a whole number (0 or more)"),
  is_featured: z.boolean(),
  is_published: z.boolean(),
});
export type ProductInput = z.infer<typeof productSchema>;

export const variantSchema = z.object({
  name: z.string().trim().min(1, "Enter a name, e.g. 1kg").max(80),
  sku: opt(60, "SKU"),
  price_kes: price,
  availability: z.enum(["in_stock", "low_stock", "out_of_stock", "on_request"]),
  sort_order: z.number().refine((n) => Number.isInteger(n) && n >= 0 && n < 1000, "Use a whole number"),
  is_active: z.boolean(),
});
export type VariantInput = z.infer<typeof variantSchema>;

export const breederSchema = z.object({
  name: z.string().trim().min(1, "Enter the breeder’s name").max(120),
  location: opt(160, "Location"),
  description: opt(4000, "Description"),
  is_active: z.boolean(),
  phone: opt(40, "Phone"),
  email: z.string().trim().max(254).refine((v) => v === "" || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), "Enter a valid email").transform((v) => v || null),
  address: opt(500, "Address"),
  internal_notes: opt(4000, "Internal notes"),
  is_verified: z.boolean(),
  verification_notes: opt(4000, "Verification notes"),
}).superRefine((b, ctx) => {
  if (b.is_verified && !b.verification_notes)
    ctx.addIssue({ code: "custom", path: ["verification_notes"], message: "Write what was checked, when and how. A breeder can only be verified with notes." });
});
export type BreederInput = z.infer<typeof breederSchema>;

/** "Made in: Kenya" per line -> { "Made in": "Kenya" } */
export function parseSpecifications(input: string): { value: Record<string, string>; error?: string } {
  const value: Record<string, string> = {};
  const lines = input.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length > 30) return { value, error: "Use at most 30 detail lines." };
  for (const line of lines) {
    const i = line.indexOf(":");
    if (i < 1 || i === line.length - 1) return { value, error: `Write each detail as “Name: Value”. Check this line: ${line.slice(0, 40)}` };
    const k = line.slice(0, i).trim(), v = line.slice(i + 1).trim();
    if (k.length > 60 || v.length > 200) return { value, error: "A detail line is too long." };
    value[k] = v;
  }
  return { value };
}

export const specsToText = (specs: Record<string, unknown> | null | undefined) =>
  Object.entries(specs ?? {}).map(([k, v]) => `${k}: ${String(v)}`).join("\n");

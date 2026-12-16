import { z } from "zod";
import { toWhatsAppNumber } from "@/lib/config/settings";

const slug = z.string().trim().toLowerCase().max(120)
  .refine((v) => v === "" || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v), "Use lowercase letters, numbers and hyphens only");
const opt = (max: number, label = "Text") => z.string().trim().max(max, `${label} is too long (max ${max} characters)`).transform((v) => v || null);
const price = z.number().nullable().refine((n) => n === null || (Number.isFinite(n) && n >= 0 && n < 100_000_000), "Enter a valid price (0 or more)");
const intRange = (min: number, max: number, label: string) =>
  z.number().nullable().refine((n) => n === null || (Number.isInteger(n) && n >= min && n <= max), `${label}: enter a whole number from ${min} to ${max}`);
const sortOrder = z.number().refine((n) => Number.isInteger(n) && n >= 0 && n <= 999, "Order: use a whole number from 0 to 999");
const uuidOrEmpty = z.string().trim().refine((v) => v === "" || /^[0-9a-f-]{36}$/i.test(v), "Invalid selection").transform((v) => v || null);
const list = (maxItems: number, maxLen: number, label: string) =>
  z.array(z.string().trim().min(1).max(maxLen, `Each ${label} line must be under ${maxLen} characters`)).max(maxItems, `Use at most ${maxItems} ${label} lines`);

/** Splits a textarea into trimmed, non-empty lines. */
export const toLines = (v: string) => v.split("\n").map((l) => l.trim()).filter(Boolean);
/** "a, b, c" -> ["a","b","c"] */
export const toCommaList = (v: string) => v.split(",").map((l) => l.trim()).filter(Boolean);

export const groomingSchema = z.object({
  name: z.string().trim().min(1, "Enter the service name").max(120),
  slug, description: opt(4000, "Description"), inclusions: list(20, 200, "inclusion"),
  price_kes: price, price_note: opt(80, "Price note"), duration_minutes: intRange(1, 1440, "Duration"),
  is_available: z.boolean(), is_published: z.boolean(), sort_order: sortOrder,
});
export type GroomingInput = z.infer<typeof groomingSchema>;

export const programmeSchema = z.object({
  name: z.string().trim().min(1, "Enter the programme name").max(120),
  slug, description: opt(4000, "Description"),
  level: z.enum(["", "beginner", "intermediate", "advanced", "all"]).transform((v) => v || null),
  duration_weeks: intRange(1, 104, "Weeks"), sessions_count: intRange(1, 500, "Sessions"),
  benefits: list(20, 200, "benefit"), price_kes: price, price_note: opt(80, "Price note"),
  trainer_id: uuidOrEmpty, is_available: z.boolean(), is_published: z.boolean(), sort_order: sortOrder,
});
export type ProgrammeInput = z.infer<typeof programmeSchema>;

export const trainerSchema = z.object({
  name: z.string().trim().min(1, "Enter the name").max(120),
  role_title: opt(120, "Role"), bio: opt(4000, "Bio"),
  specialties: list(12, 60, "specialty"), sort_order: sortOrder, is_active: z.boolean(),
});
export type TrainerInput = z.infer<typeof trainerSchema>;

export const blogPostSchema = z.object({
  title: z.string().trim().min(1, "Enter a title").max(200),
  slug, excerpt: opt(400, "Summary"), content: z.string().max(100_000, "The article is too long"),
  category_id: uuidOrEmpty, author_name: opt(120, "Author"),
  status: z.enum(["draft", "published"]),
  publish_date: z.string().trim().refine((v) => v === "" || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))), "Enter a valid date"),
  is_featured: z.boolean(),
  seo_title: opt(70, "Search title"), seo_description: opt(200, "Search description"), cover_image_alt: opt(200, "Cover description"),
}).superRefine((p, ctx) => {
  if (p.status === "published" && !p.content.trim()) ctx.addIssue({ code: "custom", path: ["content"], message: "Write the article before publishing it." });
});
export type BlogPostInput = z.infer<typeof blogPostSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(80), slug, description: opt(500, "Description"),
  parent_id: uuidOrEmpty, sort_order: sortOrder, is_active: z.boolean(),
});
export type CategoryInput = z.infer<typeof categorySchema>;

export const blogCategorySchema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(80), slug, description: opt(500, "Description"), sort_order: sortOrder,
});
export type BlogCategoryInput = z.infer<typeof blogCategorySchema>;

const httpsUrl = z.string().trim().max(300).refine((v) => v === "" || /^https:\/\/[^\s]+$/i.test(v), "Use a full link starting with https://").transform((v) => v || "");

export const settingsSchema = z.object({
  whatsapp_number: z.string().trim().transform((v, ctx) => {
    const n = toWhatsAppNumber(v);
    if (!n) { ctx.addIssue({ code: "custom", message: "Enter a valid number, for example 0723 914 651" }); return z.NEVER; }
    return n;
  }),
  phone: z.string().trim().min(5, "Enter the phone number").max(40),
  email: z.string().trim().max(254).refine((v) => v === "" || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v), "Enter a valid email").transform((v) => v || ""),
  address: z.string().trim().min(3, "Enter the address").max(300),
  hours: z.array(z.object({ days: z.string().trim().min(1).max(60), time: z.string().trim().min(1).max(60) })).max(10),
  facebook: httpsUrl, instagram: httpsUrl, tiktok: httpsUrl, youtube: httpsUrl,
});
export type SettingsInput = z.infer<typeof settingsSchema>;

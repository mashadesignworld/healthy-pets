import { z } from "zod";

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .max(120)
  .refine(
    (v) => v === "" || /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v),
    "Use lowercase letters, numbers and hyphens only"
  );

const opt = (max: number, label = "Text") =>
  z
    .string()
    .trim()
    .max(max, `${label} is too long (max ${max} characters)`)
    .transform((v) => v || null);

const uuidOrEmpty = z
  .string()
  .trim()
  .refine((v) => v === "" || /^[0-9a-f-]{36}$/i.test(v), "Invalid selection")
  .transform((v) => v || null);

export const blogPostSchema = z.object({
  title: z.string().trim().min(1, "Enter the article title").max(200, "Title is too long"),
  slug,
  excerpt: opt(500, "Excerpt"),
  content: z.string().trim().min(1, "Enter article content").max(50000, "Content is too long"),
  category_id: uuidOrEmpty,
  status: z.enum(["draft", "published"], { message: "Choose draft or published" }),
  publish_date: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use YYYY-MM-DD format")
    .transform((v) => v || undefined)
    .optional(),
});
export type BlogPostInput = z.infer<typeof blogPostSchema>;

export const blogCategorySchema = z.object({
  name: z.string().trim().min(1, "Enter the category name").max(120, "Name is too long"),
  slug,
  description: opt(500, "Description"),
});
export type BlogCategoryInput = z.infer<typeof blogCategorySchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Enter the category name").max(120, "Name is too long"),
  slug,
  description: opt(500, "Description"),
  parent_id: uuidOrEmpty,
});
export type CategoryInput = z.infer<typeof categorySchema>;

export const groomingSchema = z.object({
  name: z.string().trim().min(1, "Enter the service name").max(120, "Name is too long"),
  slug,
  description: opt(4000, "Description"),
  is_active: z.boolean(),
});
export type GroomingInput = z.infer<typeof groomingSchema>;

export const programmeSchema = z.object({
  name: z.string().trim().min(1, "Enter the programme name").max(120, "Name is too long"),
  slug,
  description: opt(4000, "Description"),
  is_active: z.boolean(),
});
export type ProgrammeInput = z.infer<typeof programmeSchema>;

export const trainerSchema = z.object({
  name: z.string().trim().min(1, "Enter the trainer’s name").max(120, "Name is too long"),
  role: opt(120, "Role"),
  bio: opt(4000, "Bio"),
  is_active: z.boolean(),
});
export type TrainerInput = z.infer<typeof trainerSchema>;

export const settingsSchema = z.object({
  whatsapp_number: opt(40, "WhatsApp number"),
  phone: opt(40, "Phone"),
  email: opt(254, "Email"),
  address: opt(300, "Address"),
  hours: z.array(
    z.object({
      days: z.string().trim().min(1).max(80),
      time: z.string().trim().min(1).max(80),
    })
  ),
  facebook: z.string().trim().max(300),
  instagram: z.string().trim().max(300),
  tiktok: z.string().trim().max(300),
  youtube: z.string().trim().max(300),
});
export type SettingsInput = z.infer<typeof settingsSchema>;
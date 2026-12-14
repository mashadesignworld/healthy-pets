import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120, "That name is too long"),
  email: z.string().trim().min(1, "Please enter your email").email("Enter a valid email address").max(254),
  phone: z
    .string()
    .trim()
    .max(40)
    .regex(/^[0-9+()\-\s]*$/, "Use digits, spaces, + or - only")
    .optional()
    .or(z.literal("")),
  subject: z.string().trim().max(200, "Keep the subject under 200 characters").optional().or(z.literal("")),
  message: z.string().trim().min(10, "Please write at least a few words").max(2000, "Please keep your message under 2000 characters"),
  /** Honeypot: real visitors never see or fill this. */
  website: z.string().max(200).optional(),
});
export type ContactInput = z.infer<typeof contactSchema>;

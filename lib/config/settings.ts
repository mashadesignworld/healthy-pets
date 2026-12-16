import { siteConfig } from "./site";

export type BusinessHours = { days: string; time: string };
export type GalleryPair = { before: string; after: string; caption?: string };
export type GalleryItem = { path: string; caption?: string };

/** Business details that can be edited from the database (site_settings). */
export type SiteSettings = {
  whatsappNumber: string;
  phone: string;
  phoneTel: string;
  email?: string;
  address: string;
  hours: BusinessHours[];
  social: { facebook?: string; instagram?: string; tiktok?: string; youtube?: string };
  groomingGallery: GalleryPair[];
  trainingGallery: GalleryItem[];
};

/** "0799 110 004" -> "+254799110004" */
export function toTel(phone: string): string {
  const d = phone.replace(/\D/g, "");
  if (d.startsWith("254")) return `+${d}`;
  if (d.startsWith("0")) return `+254${d.slice(1)}`;
  return `+${d}`;
}

/** Placeholder addresses (example.com / .example) are never shown to visitors. */
export const realEmail = (e?: string | null) => (e && e.includes("@") && !/\.example$|example\.com$/i.test(e.trim()) ? e.trim() : undefined);

export function defaultSettings(): SiteSettings {
  return {
    whatsappNumber: siteConfig.whatsapp.number,
    phone: siteConfig.contact.phone,
    phoneTel: siteConfig.contact.phoneTel,
    email: realEmail(siteConfig.contact.email),
    address: siteConfig.contact.address,
    hours: [],               // hours are only shown once the business has entered real ones
    social: { ...siteConfig.social },
    groomingGallery: [],
    trainingGallery: [],
  };
}

/** "0723 914 651" / "+254 723 914 651" / "254723914651" -> "254723914651". Returns null if it does not look like a phone number. */
export function toWhatsAppNumber(input: string): string | null {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("0")) d = `254${d.slice(1)}`;
  else if (d.length === 9 && /^[17]/.test(d)) d = `254${d}`;     // 723914651
  return d.length >= 11 && d.length <= 15 ? d : null;
}

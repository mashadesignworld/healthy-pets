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

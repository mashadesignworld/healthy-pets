/**
 * Central business configuration.
 * Every brand name, contact detail and the WhatsApp number lives here.
 * Phase 4 will let the admin override these from the `site_settings` table;
 * this file stays as the fallback.
 */
export const siteConfig = {
  name: "Healthy Pets",
  tagline: "Dogs · Cats · Care",
  slogan: "Healthy Pets. Happy Families.",
  description:
    "Discover your next companion, shop trusted dog products and access professional grooming and training services.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  currency: { code: "KES", locale: "en-KE" },

  whatsapp: {
    // Digits only, with country code.
    number: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "254723914651",
  },

  contact: {
    email: "hello@healthypets.co.ke",
    phone: "0723 914 651",
    phoneTel: "+254723914651",
    address: "Utawala, Nairobi",
    hours: [
      { days: "Monday – Friday", time: "8:00 am – 6:00 pm" },
      { days: "Saturday", time: "9:00 am – 5:00 pm" },
      { days: "Sunday", time: "Closed" },
    ],
  },

  social: {
    facebook: "https://www.facebook.com/healthypets",
    instagram: "https://www.instagram.com/healthypets",
    youtube: "https://www.youtube.com/@healthypets",
    tiktok: "https://www.tiktok.com/@healthypets",
  },

  announcement: {
    left: "Happy Pets. Healthier Lives.",
    centre: "Quality Products | Professional Services | Trusted Care",
  },
} as const;

export type SiteConfig = typeof siteConfig;

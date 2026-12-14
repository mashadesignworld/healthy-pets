import { cache } from "react";
import { defaultSettings, realEmail, toTel, type SiteSettings } from "@/lib/config/settings";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";

const text = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v.trim() : undefined);
const list = <T,>(v: unknown, ok: (x: unknown) => x is T): T[] => (Array.isArray(v) ? v.filter(ok) : []);
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null;

/** Settings from the database, falling back to lib/config/site.ts for anything missing. Never throws. */
export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const s = defaultSettings();
  if (!isSupabaseConfigured()) return s;
  try {
    const { data, error } = await createPublicClient().from("site_settings").select("key, value");
    if (error || !data) return s;
    const m = new Map((data as { key: string; value: unknown }[]).map((r) => [r.key, r.value]));

    const wa = text(m.get("whatsapp_number"))?.replace(/\D/g, "");
    if (wa) s.whatsappNumber = wa;
    const phone = text(m.get("phone"));
    if (phone) { s.phone = phone; s.phoneTel = toTel(phone); }
    s.email = m.has("email") ? realEmail(text(m.get("email"))) : s.email;
    s.address = text(m.get("address")) ?? s.address;

    if (m.has("business_hours"))
      s.hours = list(m.get("business_hours"), (x): x is { days: string; time: string } => isObj(x) && typeof x.days === "string" && typeof x.time === "string");

    const social = m.get("social_links");
    if (isObj(social)) {
      s.social = {
        facebook: text(social.facebook), instagram: text(social.instagram),
        tiktok: text(social.tiktok), youtube: text(social.youtube),
      };
    }
    s.groomingGallery = list(m.get("grooming_gallery"), (x): x is { before: string; after: string; caption?: string } => isObj(x) && typeof x.before === "string" && typeof x.after === "string");
    s.trainingGallery = list(m.get("training_gallery"), (x): x is { path: string; caption?: string } => isObj(x) && typeof x.path === "string");
    return s;
  } catch (e) {
    console.error("[settings]", e instanceof Error ? e.message : e);
    return s;
  }
});

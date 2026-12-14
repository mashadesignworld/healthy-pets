"use client";

import { createContext, useContext } from "react";
import { defaultSettings, type SiteSettings } from "@/lib/config/settings";

const Ctx = createContext<SiteSettings>(defaultSettings());

export function SiteSettingsProvider({ settings, children }: { settings: SiteSettings; children: React.ReactNode }) {
  return <Ctx.Provider value={settings}>{children}</Ctx.Provider>;
}

export const useSiteSettings = () => useContext(Ctx);

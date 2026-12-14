import type { Metadata, Viewport } from "next";
import { Caveat, Inter, Poppins } from "next/font/google";
import { siteConfig } from "@/lib/config/site";
import { EnquiryProvider } from "@/hooks/useEnquiryList";
import { getSiteSettings } from "@/lib/data/settings";
import { SiteSettingsProvider } from "@/components/providers/SiteSettingsProvider";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { FloatingWhatsApp } from "@/components/shared/FloatingWhatsApp";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const poppins = Poppins({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-poppins", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-caveat", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: `${siteConfig.name} | Dogs, Dog Food, Grooming & Training`, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: `${siteConfig.name} | Everything Your Dog Needs, In One Place`,
    description: siteConfig.description,
    locale: "en_KE",
  },
};

export const viewport: Viewport = { themeColor: "#0A692F" };

/** Business details (phone, WhatsApp number...) are re-read from the database at most once a minute. */
export const revalidate = 60;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable} ${caveat.variable}`}>
      <body className="min-h-screen">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-brand-950"
        >
          Skip to content
        </a>
        <SiteSettingsProvider settings={settings}>
          <EnquiryProvider>
            <SiteChrome
              top={<><AnnouncementBar /><Header /></>}
              bottom={<><Footer /><FloatingWhatsApp /></>}
            >
              {children}
            </SiteChrome>
          </EnquiryProvider>
        </SiteSettingsProvider>
      </body>
    </html>
  );
}

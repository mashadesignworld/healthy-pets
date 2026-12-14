import Link from "next/link";
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { siteConfig } from "@/lib/config/site";
import { getSiteSettings } from "@/lib/data/settings";
import { footerNav } from "@/lib/config/navigation";
import { messages } from "@/lib/whatsapp";
import { Container } from "@/components/shared/Container";
import { Logo } from "@/components/shared/Logo";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { TikTokIcon } from "@/components/shared/icons";
import { NewsletterForm } from "./NewsletterForm";

function LinkColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="mb-3 font-heading text-sm font-semibold text-white">{title}</h2>
      <ul className="space-y-2 text-sm text-white/75">
        {links.map((l) => (
          <li key={l.label}>
            <Link href={l.href} className="hover:text-mint">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export async function Footer() {
  const settings = await getSiteSettings();
  const socials = [
    { label: "Facebook", href: settings.social.facebook, Icon: Facebook },
    { label: "Instagram", href: settings.social.instagram, Icon: Instagram },
    { label: "YouTube", href: settings.social.youtube, Icon: Youtube },
    { label: "TikTok", href: settings.social.tiktok, Icon: TikTokIcon },
  ].filter((s): s is { label: string; href: string; Icon: typeof Facebook } => Boolean(s.href));

  return (
    <footer className="dark-surface bg-brand text-white">
      <Container className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <Logo variant="light" />
          <p className="mt-4 max-w-xs text-sm text-white/75">{siteConfig.description}</p>
          <ul className="mt-5 space-y-2 text-sm text-white/75">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-mint" aria-hidden="true" />
              {settings.address}
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-4 shrink-0 text-mint" aria-hidden="true" />
              <a href={`tel:${settings.phoneTel}`} className="hover:text-mint">
                {settings.phone}
              </a>
            </li>
            {settings.email && (
              <li className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 text-mint" aria-hidden="true" />
                <a href={`mailto:${settings.email}`} className="hover:text-mint">
                  {settings.email}
                </a>
              </li>
            )}
          </ul>
        </div>

        <div className="lg:col-span-4">
          <h2 className="font-heading text-lg font-semibold">Stay updated</h2>
          <p className="mb-4 mt-1 text-sm text-white/75">Get the latest tips, products and offers.</p>
          <NewsletterForm />
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-2 lg:col-span-5">
          <LinkColumn title="Quick Links" links={footerNav.quickLinks} />
          <LinkColumn title="Shop" links={footerNav.shop} />
          <div className="col-span-2 sm:col-span-1">
            <LinkColumn title="Support" links={footerNav.support} />
            {socials.length > 0 && <h2 className="mb-3 mt-6 font-heading text-sm font-semibold">Follow Us</h2>}
            <ul className="flex gap-3">
              {socials.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="grid size-9 place-items-center rounded-full bg-white/10 hover:bg-accent hover:text-brand-950"
                  >
                    <Icon className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="md:col-span-2 lg:col-span-12">
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-white/5 p-5 sm:flex-row sm:items-center">
            <p className="font-heading text-base font-semibold">Questions about a dog, product or service?</p>
            <WhatsAppButton message={messages.general()}>Chat on WhatsApp</WhatsAppButton>
          </div>
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col items-center justify-between gap-3 py-5 text-sm text-white/70 md:flex-row">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <p className="font-script text-xl text-mint">{siteConfig.slogan}</p>
          <ul className="flex gap-4">
            {footerNav.legal.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className="hover:text-mint">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </footer>
  );
}

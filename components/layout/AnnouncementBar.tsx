import { ArrowRight, PawPrint, Truck } from "lucide-react";
import { siteConfig } from "@/lib/config/site";
import { getSiteSettings } from "@/lib/data/settings";
import { buildWhatsAppUrl, messages } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/shared/icons";
import { Container } from "@/components/shared/Container";

export async function AnnouncementBar() {
  const { whatsappNumber } = await getSiteSettings();
  return (
    <div className="dark-surface bg-brand text-xs text-white sm:text-[13px]">
      <Container className="flex h-9 items-center justify-between gap-4">
        <p className="flex min-w-0 items-center gap-2 truncate">
          <PawPrint className="size-4 shrink-0 fill-mint text-mint" aria-hidden="true" />
          <span className="truncate">{siteConfig.announcement.left}</span>
        </p>
        <p className="hidden items-center gap-2 lg:flex">
          <Truck className="size-4 text-mint" aria-hidden="true" />
          {siteConfig.announcement.centre}
        </p>
        <a
          href={buildWhatsAppUrl(messages.general(), whatsappNumber)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex shrink-0 items-center gap-2 font-medium hover:text-mint"
        >
          <WhatsAppIcon className="size-4 text-[#25d366]" />
          <span className="hidden sm:inline">Chat with us on WhatsApp</span>
          <span className="sm:hidden">WhatsApp</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </a>
      </Container>
    </div>
  );
}

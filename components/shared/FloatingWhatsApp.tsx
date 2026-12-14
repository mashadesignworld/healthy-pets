import { getSiteSettings } from "@/lib/data/settings";
import { buildWhatsAppUrl, messages } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./icons";

export async function FloatingWhatsApp() {
  const { whatsappNumber } = await getSiteSettings();
  return (
    <a
      href={buildWhatsAppUrl(messages.general(), whatsappNumber)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-4 right-4 z-30 grid size-14 place-items-center rounded-full bg-whatsapp text-white shadow-lift transition-transform hover:scale-105 sm:bottom-6 sm:right-6"
    >
      <WhatsAppIcon className="size-7" />
    </a>
  );
}

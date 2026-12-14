"use client";

import { useSiteSettings } from "@/components/providers/SiteSettingsProvider";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { buttonStyles, type ButtonSize, type ButtonVariant } from "./buttonStyles";
import { WhatsAppIcon } from "./icons";

type Props = {
  /** Contextual prefilled message. Build it with `messages.*` from lib/whatsapp. */
  message?: string;
  children?: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
};

/** The single reusable WhatsApp enquiry link. The number comes from the site settings (database, then config file). */
export function WhatsAppButton({ message, children = "Enquire on WhatsApp", variant = "whatsapp", size = "md", className }: Props) {
  const { whatsappNumber } = useSiteSettings();
  return (
    <a
      href={buildWhatsAppUrl(message, whatsappNumber)}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonStyles({ variant, size, className })}
    >
      <WhatsAppIcon className="size-5 shrink-0" />
      {children}
    </a>
  );
}

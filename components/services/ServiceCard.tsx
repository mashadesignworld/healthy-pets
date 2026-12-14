import { Check, Clock } from "lucide-react";
import { formatPrice } from "@/lib/utils/format";
import type { ServiceCardData } from "@/lib/data/services";
import { AppIcon } from "@/components/shared/AppIcon";
import { Photo } from "@/components/shared/Photo";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import type { IconName } from "@/types";

export function ServiceCard({ service, message, icon, ctaLabel }: { service: ServiceCardData; message: string; icon: IconName; ctaLabel: string }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-shadow hover:shadow-lift">
      {service.imageUrl && (
        <Photo src={service.imageUrl} alt="" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[16/10]" fallback={<AppIcon name={icon} />} />
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-soft text-brand">
            <AppIcon name={icon} className="size-5" />
          </span>
          <h3 className="font-heading text-lg font-bold leading-snug text-brand">{service.name}</h3>
        </div>

        {service.description && <p className="mt-3 text-sm text-ink/85">{service.description}</p>}

        {service.meta.length > 0 && (
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-muted">
            <Clock className="size-3.5" aria-hidden="true" />
            {service.meta.map((m) => <span key={m}>{m}</span>)}
          </p>
        )}

        {service.inclusions.length > 0 && (
          <ul className="mt-4 space-y-1.5 text-sm">
            {service.inclusions.map((i) => (
              <li key={i} className="flex gap-2 text-ink">
                <Check className="mt-0.5 size-4 shrink-0 text-accent-700" aria-hidden="true" />{i}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-5">
          <p className="font-bold text-ink">
            {service.detailsPending ? "Ask us for details and pricing" : service.price === null ? "Price on request" : `${service.priceNote ? service.priceNote + " " : ""}${formatPrice(service.price)}`}
          </p>
          {!service.available && <p className="mt-1 text-xs font-semibold text-amber-800">Not taking bookings right now. Ask us when it reopens.</p>}
          <WhatsAppButton message={message} className="mt-3 w-full">{ctaLabel}</WhatsAppButton>
        </div>
      </div>
    </article>
  );
}

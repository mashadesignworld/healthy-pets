import Link from "next/link";
import { MapPin, ShieldCheck } from "lucide-react";
import type { CardDog } from "@/types/catalogue";
import type { DogAvailability } from "@/types/database";
import { formatPrice } from "@/lib/utils/format";
import { messages } from "@/lib/whatsapp";
import { cn } from "@/lib/utils/cn";
import { AppIcon } from "@/components/shared/AppIcon";
import { Photo } from "@/components/shared/Photo";
import { SampleBadge } from "@/components/shared/SampleBadge";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { buttonStyles } from "@/components/shared/buttonStyles";

export const dogAvailabilityLabels: Record<DogAvailability, { label: string; className: string }> = {
  available: { label: "Available", className: "bg-emerald-100 text-emerald-900" },
  reserved: { label: "Reserved", className: "bg-amber-100 text-amber-900" },
  sold: { label: "Sold", className: "bg-line text-muted" },
  unavailable: { label: "Not available", className: "bg-line text-muted" },
};

export function dogPriceLabel(dog: Pick<CardDog, "price" | "listingType">) {
  if (dog.price === null) return dog.listingType === "adoption" ? "Adoption fee on request" : "Price on request";
  return formatPrice(dog.price);
}

export function DogCard({ dog }: { dog: CardDog }) {
  const status = dogAvailabilityLabels[dog.availability];
  const href = dog.slug ? `/dogs/${dog.slug}` : "/dogs";
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-shadow hover:shadow-lift">
      <div className="relative">
        <Link href={href} tabIndex={-1} aria-hidden="true">
          <Photo
            src={dog.imageUrl}
            alt={dog.imageAlt ?? `${dog.breed} named ${dog.name}`}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="aspect-[4/3]"
            fallback={<AppIcon name="dog" />}
          />
        </Link>
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {dog.isSample ? <SampleBadge>Sample listing</SampleBadge> : <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-semibold", status.className)}>{status.label}</span>}
          {dog.listingType === "adoption" && <span className="rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-semibold text-white">Adoption</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-heading text-lg font-bold text-brand">{dog.name}</h3>
        <p className="text-sm font-medium text-ink">{dog.breed}</p>
        <p className="mt-1 text-sm capitalize text-muted">{dog.ageLabel} · {dog.gender}</p>
        {dog.location && (
          <p className="mt-1 flex items-center gap-1 text-sm text-muted">
            <MapPin className="size-3.5" aria-hidden="true" />{dog.location}
          </p>
        )}
        {dog.vaccinationDocumented && (
          <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="size-3.5" aria-hidden="true" />Vaccination documented
          </p>
        )}
        <p className="mt-2 text-sm font-semibold text-ink">{dogPriceLabel(dog)}</p>
        <div className="mt-auto flex gap-2 pt-4">
          <Link href={href} className={buttonStyles({ variant: "brand", size: "sm", className: "flex-1" })}>View Details</Link>
          <WhatsAppButton message={messages.dog(`${dog.breed} (${dog.name})`)} size="sm" className="px-3">
            <span className="sr-only sm:not-sr-only">Enquire</span>
          </WhatsAppButton>
        </div>
      </div>
    </article>
  );
}

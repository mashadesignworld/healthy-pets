import Link from "next/link";
import { MapPin } from "lucide-react";
import type { SampleDog } from "@/types";
import { messages } from "@/lib/whatsapp";
import { AppIcon } from "@/components/shared/AppIcon";
import { Photo } from "@/components/shared/Photo";
import { SampleBadge } from "@/components/shared/SampleBadge";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { buttonStyles } from "@/components/shared/buttonStyles";

export function DogCard({ dog }: { dog: SampleDog }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-shadow hover:shadow-lift">
      <div className="relative">
        <Photo
          src={dog.image}
          alt={`${dog.breed} named ${dog.name}`}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="aspect-[4/3]"
          fallback={<AppIcon name="dog" />}
        />
        <span className="absolute left-3 top-3">
          <SampleBadge>Sample listing</SampleBadge>
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-heading text-lg font-bold text-brand">{dog.name}</h3>
        <p className="text-sm font-medium text-ink">{dog.breed}</p>
        <p className="mt-1 text-sm text-muted">
          {dog.age} · {dog.gender}
        </p>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted">
          <MapPin className="size-3.5" aria-hidden="true" />
          {dog.location}
        </p>
        <p className="mt-2 text-sm font-semibold text-ink">Price on request</p>
        <div className="mt-4 flex gap-2 pt-1">
          <Link href="/dogs" className={buttonStyles({ variant: "brand", size: "sm", className: "flex-1" })}>
            View Details
          </Link>
          <WhatsAppButton message={messages.dog(`${dog.breed} (${dog.name})`)} size="sm" className="px-3">
            <span className="sr-only sm:not-sr-only">Enquire</span>
          </WhatsAppButton>
        </div>
      </div>
    </article>
  );
}

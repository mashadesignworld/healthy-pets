"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/utils/format";
import { messages } from "@/lib/whatsapp";
import { cn } from "@/lib/utils/cn";
import type { ProductAvailability } from "@/types/database";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { AddToEnquiryButton } from "./AddToEnquiryButton";
import { availabilityLabels } from "./ProductCard";

type Variant = { id: string; name: string; price_kes: number | null; availability: ProductAvailability };

/** Price, size/variation picker and the enquiry buttons. Everything goes through WhatsApp: there is no checkout. */
export function ProductActions({ slug, name, price, availability, variants }: {
  slug: string; name: string; price: number | null; availability: ProductAvailability; variants: Variant[];
}) {
  const [selected, setSelected] = useState<Variant | null>(variants[0] ?? null);
  const shownPrice = selected?.price_kes ?? price;
  const shownAvailability = selected?.availability ?? availability;
  const label = selected ? `${name} (${selected.name})` : name;
  const status = availabilityLabels[shownAvailability];

  return (
    <div>
      <p className="text-3xl font-extrabold text-brand">{shownPrice === null ? "Price on request" : formatPrice(shownPrice)}</p>
      <p className={cn("mt-1 text-sm font-medium", status.className)}>{status.label}</p>

      {variants.length > 0 && (
        <fieldset className="mt-5">
          <legend className="text-sm font-semibold text-ink">Size / option</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setSelected(v)}
                aria-pressed={selected?.id === v.id}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm font-semibold",
                  selected?.id === v.id ? "border-brand bg-brand text-white" : "border-line bg-white text-brand hover:border-brand",
                )}
              >
                {v.name}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <WhatsAppButton message={messages.product(label)} size="lg" className="flex-1">
          Enquire on WhatsApp
        </WhatsAppButton>
        <div className="sm:w-56">
          <AddToEnquiryButton item={{ id: selected ? `${slug}:${selected.name}` : slug, name: label, kind: "product" }} className="py-3.5 text-base" />
        </div>
      </div>
      <p className="mt-3 text-sm text-muted">No online payment. We confirm availability, price and delivery with you on WhatsApp.</p>
    </div>
  );
}

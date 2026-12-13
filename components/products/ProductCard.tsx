import Link from "next/link";
import { formatPrice } from "@/lib/utils/format";
import type { CardProduct } from "@/types/catalogue";
import type { ProductAvailability } from "@/types/database";
import { AppIcon } from "@/components/shared/AppIcon";
import { Photo } from "@/components/shared/Photo";
import { cn } from "@/lib/utils/cn";
import { AddToEnquiryButton } from "./AddToEnquiryButton";

export const availabilityLabels: Record<ProductAvailability, { label: string; className: string }> = {
  in_stock: { label: "In stock", className: "text-emerald-800" },
  low_stock: { label: "Low stock", className: "text-amber-800" },
  out_of_stock: { label: "Out of stock", className: "text-red-800" },
  on_request: { label: "Ask for availability", className: "text-muted" },
};

export function ProductCard({ product, className }: { product: CardProduct; className?: string }) {
  const status = availabilityLabels[product.availability];
  return (
    <article className={cn("flex h-full flex-col rounded-2xl bg-white p-3 text-center shadow-card transition-shadow hover:shadow-lift", className)}>
      <Link href={`/shop/${product.slug}`} className="block rounded-xl">
        <Photo
          src={product.imageUrl}
          alt={product.imageAlt ?? product.name}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          fit="contain"
          tone="light"
          className="aspect-[4/3] rounded-xl"
          fallback={<AppIcon name="bone" />}
        />
        <p className="mt-3 text-xs text-muted">{[product.brand, product.category].filter(Boolean).join(" · ")}</p>
        <h3 className="mt-1 min-h-10 font-heading text-sm font-semibold leading-snug text-brand">{product.name}</h3>
      </Link>
      <p className="mt-1 font-bold text-ink">{product.price === null ? "Price on request" : formatPrice(product.price)}</p>
      <p className={cn("mt-0.5 text-xs", status.className)}>{status.label}</p>
      <div className="mt-auto pt-3">
        <AddToEnquiryButton item={{ id: product.slug, name: product.name, kind: "product" }} />
      </div>
    </article>
  );
}

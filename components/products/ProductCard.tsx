import { formatPrice } from "@/lib/utils/format";
import type { Availability, SampleProduct } from "@/types";
import { AppIcon } from "@/components/shared/AppIcon";
import { Photo } from "@/components/shared/Photo";
import { AddToEnquiryButton } from "./AddToEnquiryButton";

const availability: Record<Availability, { label: string; className: string }> = {
  in_stock: { label: "In stock", className: "text-emerald-700" },
  low_stock: { label: "Low stock", className: "text-amber-700" },
  out_of_stock: { label: "Out of stock", className: "text-red-700" },
  on_request: { label: "Ask for availability", className: "text-muted" },
};

export function ProductCard({ product }: { product: SampleProduct }) {
  const status = availability[product.availability];
  return (
    <article className="flex h-full w-48 flex-col rounded-2xl bg-white p-3 text-center shadow-card transition-shadow hover:shadow-lift sm:w-52">
      <Photo
        src={product.image}
        alt={product.name}
        sizes="208px"
        fit="contain"
        tone="light"
        className="aspect-[4/3] rounded-xl"
        fallback={<AppIcon name={product.icon} />}
      />
      <p className="mt-3 text-xs text-muted">
        {product.brand} · {product.category}
      </p>
      <h3 className="mt-1 min-h-10 font-heading text-sm font-semibold leading-snug text-brand">{product.name}</h3>
      <p className="mt-1 font-bold text-ink">{product.price === null ? "Price on request" : formatPrice(product.price)}</p>
      <p className={`mt-0.5 text-xs ${status.className}`}>{status.label}</p>
      <div className="mt-auto pt-3">
        <AddToEnquiryButton item={{ id: product.id, name: product.name, kind: "product" }} />
      </div>
    </article>
  );
}

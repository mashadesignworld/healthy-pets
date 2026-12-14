"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteVariantAction, saveVariantAction } from "@/lib/admin/actions/products";
import type { ProductVariant } from "@/types/database";
import { inputClass } from "./fields";
import { useServerForm } from "./useServerForm";

function VariantRow({ productId, variant }: { productId: string; variant?: ProductVariant }) {
  const router = useRouter();
  const { state, pending, onSubmit, errors } = useServerForm(async (fd) => {
    const r = await saveVariantAction(fd);
    if (r.ok) { if (!variant) (document.getElementById("new-variant-form") as HTMLFormElement | null)?.reset(); router.refresh(); }
    return r;
  });
  const [del, startDel] = useTransition();
  const [delError, setDelError] = useState<string>();
  const cell = `${inputClass} py-2`;
  return (
    <form id={variant ? undefined : "new-variant-form"} onSubmit={onSubmit} noValidate className="grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-[1.4fr_1fr_1fr_1fr_5rem_auto] sm:items-center">
      <input type="hidden" name="product_id" value={productId} />
      {variant && <input type="hidden" name="variant_id" value={variant.id} />}
      <input name="name" aria-label="Option name" aria-invalid={Boolean(errors.name)} placeholder="Name, e.g. 1kg" defaultValue={variant?.name} className={cell} />
      <input name="sku" aria-label="SKU" placeholder="SKU (optional)" defaultValue={variant?.sku ?? ""} className={cell} />
      <input name="price_kes" aria-label="Price in KES" type="number" min="0" step="any" placeholder="Price KES" defaultValue={variant?.price_kes ?? ""} className={cell} />
      <select name="availability" aria-label="Availability" defaultValue={variant?.availability ?? "on_request"} className={cell}>
        <option value="on_request">Ask</option><option value="in_stock">In stock</option><option value="low_stock">Low stock</option><option value="out_of_stock">Out of stock</option>
      </select>
      <input name="sort_order" aria-label="Order" type="number" min="0" defaultValue={variant?.sort_order ?? 0} className={cell} />
      <div className="flex items-center gap-2">
        <label className="flex items-center gap-1.5 text-xs font-semibold text-muted"><input type="checkbox" name="is_active" defaultChecked={variant?.is_active ?? true} className="accent-[var(--color-brand)]" />Active</label>
        <button type="submit" disabled={pending} className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60">{pending ? "…" : variant ? "Save" : "Add"}</button>
        {variant && (
          <button type="button" disabled={del} onClick={() => { if (window.confirm(`Delete the option “${variant.name}”?`)) startDel(async () => { const r = await deleteVariantAction(productId, variant.id); if (r.error) setDelError(r.error); router.refresh(); }); }} className="rounded-full px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button>
        )}
      </div>
      {(state.error || delError) && <p role="alert" className="text-sm text-red-700 sm:col-span-6">{state.error ?? delError}</p>}
      {state.ok && <p role="status" className="text-sm text-emerald-800 sm:col-span-6">{state.message}</p>}
    </form>
  );
}

export function VariantsManager({ productId, variants }: { productId: string; variants: ProductVariant[] }) {
  return (
    <section aria-labelledby="variants-h" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <h2 id="variants-h" className="font-heading text-lg font-bold text-brand">Sizes and options</h2>
      <p className="mt-1 text-sm text-muted">Optional. Use for sizes or pack sizes (for example 500g and 1kg). A price here replaces the product price while that option is selected.</p>
      <div className="mt-4 space-y-3">
        {variants.map((v) => <VariantRow key={`${v.id}-${v.updated_at}`} productId={productId} variant={v} />)}
        <div className="pt-2"><p className="mb-2 text-sm font-semibold text-brand">Add an option</p><VariantRow productId={productId} /></div>
      </div>
    </section>
  );
}

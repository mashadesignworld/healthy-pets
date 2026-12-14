"use client";

import { saveProductAction } from "@/lib/admin/actions/products";
import { specsToText } from "@/lib/validations/admin";
import type { Product } from "@/types/database";
import { Check, Field, FormBanner, Section, SelectInput, SubmitButton, TextArea, TextInput } from "./fields";
import { useServerForm } from "./useServerForm";

type Cat = { id: string; parent_id: string | null; name: string };

export function ProductForm({ product, categories }: { product?: Product; categories: Cat[] }) {
  const { state, pending, onSubmit, errors } = useServerForm(saveProductAction);
  const p = product;
  const roots = categories.filter((c) => !c.parent_id);
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {p && <input type="hidden" name="id" value={p.id} />}

      <Section title="Basics">
        <Field label="Product name" name="name" error={errors.name} className="sm:col-span-2"><TextInput name="name" defaultValue={p?.name} error={errors.name} required maxLength={160} /></Field>
        <Field label="Brand" name="brand" error={errors.brand} optional><TextInput name="brand" defaultValue={p?.brand ?? ""} error={errors.brand} /></Field>
        <Field label="SKU" name="sku" error={errors.sku} optional hint="Your own stock code. Must be unique."><TextInput name="sku" defaultValue={p?.sku ?? ""} error={errors.sku} /></Field>
        <Field label="Category" name="category_id" error={errors.category_id} optional>
          <SelectInput name="category_id" defaultValue={p?.category_id ?? ""}>
            <option value="">No category</option>
            {roots.map((r) => (
              <optgroup key={r.id} label={r.name}>
                <option value={r.id}>{r.name}</option>
                {categories.filter((c) => c.parent_id === r.id).map((c) => <option key={c.id} value={c.id}>{r.name} › {c.name}</option>)}
              </optgroup>
            ))}
          </SelectInput>
        </Field>
        <Field label="Web address" name="slug" error={errors.slug} optional hint="Leave blank to create it automatically.">
          <TextInput name="slug" defaultValue={p?.slug ?? ""} error={errors.slug} placeholder="chicken-feet" />
        </Field>
        <fieldset className="sm:col-span-2">
          <legend className="mb-1.5 text-sm font-semibold text-brand">Suitable for</legend>
          <div className="flex gap-6">
            <Check name="pet_types" value="dog" label="Dogs" defaultChecked={(p?.pet_types ?? ["dog"]).includes("dog")} />
            <Check name="pet_types" value="cat" label="Cats" defaultChecked={(p?.pet_types ?? []).includes("cat")} />
          </div>
          {errors.pet_types && <p role="alert" className="mt-1 text-sm text-red-700">{errors.pet_types}</p>}
        </fieldset>
      </Section>

      <Section title="Price and availability">
        <Field label="Price (KES)" name="price_kes" error={errors.price_kes} optional hint="Leave empty to show “Price on request”.">
          <TextInput name="price_kes" type="number" min="0" step="any" inputMode="decimal" defaultValue={p?.price_kes ?? ""} error={errors.price_kes} />
        </Field>
        <Field label="Availability" name="availability">
          <SelectInput name="availability" defaultValue={p?.availability ?? "on_request"}>
            <option value="on_request">Ask for availability</option><option value="in_stock">In stock</option><option value="low_stock">Low stock</option><option value="out_of_stock">Out of stock</option>
          </SelectInput>
        </Field>
        <Field label="Stock quantity" name="stock_quantity" error={errors.stock_quantity} optional hint="For your own records.">
          <TextInput name="stock_quantity" type="number" min="0" step="1" inputMode="numeric" defaultValue={p?.stock_quantity ?? ""} error={errors.stock_quantity} />
        </Field>
      </Section>

      <Section title="Description" description="Describe the product factually. Please don’t make medical or health claims unless they are verified.">
        <Field label="Short description" name="short_description" error={errors.short_description} optional className="sm:col-span-2"><TextInput name="short_description" defaultValue={p?.short_description ?? ""} error={errors.short_description} maxLength={300} /></Field>
        <Field label="Full description" name="description" error={errors.description} optional className="sm:col-span-2"><TextArea name="description" rows={5} defaultValue={p?.description ?? ""} error={errors.description} /></Field>
        <Field label="Details" name="specifications" error={errors.specifications} optional className="sm:col-span-2" hint="One per line, written as Name: Value. For example “Made in: Kenya”.">
          <TextArea name="specifications" rows={4} defaultValue={specsToText(p?.specifications)} error={errors.specifications} />
        </Field>
        <Field label="Storage instructions" name="storage_instructions" error={errors.storage_instructions} optional className="sm:col-span-2"><TextInput name="storage_instructions" defaultValue={p?.storage_instructions ?? ""} error={errors.storage_instructions} placeholder="Store chilled or frozen." /></Field>
      </Section>

      <Section title="Visibility">
        <Check name="is_published" label="Published" hint="Show this product on the website. Leave unticked to keep it as a draft." defaultChecked={p?.is_published} />
        <Check name="is_featured" label="Featured" hint="Show first on the homepage." defaultChecked={p?.is_featured} />
      </Section>

      <FormBanner state={state} />
      <SubmitButton pending={pending}>{p ? "Save changes" : "Create product"}</SubmitButton>
    </form>
  );
}

"use client";

import { saveGroomingAction } from "@/lib/admin/actions/services";
import type { GroomingService } from "@/types/database";
import { Check, Field, FormBanner, Section, SubmitButton, TextArea, TextInput } from "./fields";
import { useServerForm } from "./useServerForm";

export function GroomingForm({ service }: { service?: GroomingService }) {
  const { state, pending, onSubmit, errors } = useServerForm(saveGroomingAction);
  const s = service;
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {s && <input type="hidden" name="id" value={s.id} />}
      <Section title="Service">
        <Field label="Name" name="name" error={errors.name}><TextInput name="name" defaultValue={s?.name} error={errors.name} required maxLength={120} placeholder="e.g. Full Grooming" /></Field>
        <Field label="Web address" name="slug" error={errors.slug} optional hint="Leave blank to create it automatically."><TextInput name="slug" defaultValue={s?.slug ?? ""} error={errors.slug} /></Field>
        <Field label="Description" name="description" error={errors.description} optional className="sm:col-span-2"><TextArea name="description" rows={3} defaultValue={s?.description ?? ""} error={errors.description} /></Field>
        <Field label="What is included" name="inclusions" error={errors.inclusions} optional className="sm:col-span-2" hint="One item per line, e.g. Bath, Brush out, Nail trim.">
          <TextArea name="inclusions" rows={5} defaultValue={(s?.inclusions ?? []).join("\n")} error={errors.inclusions} />
        </Field>
      </Section>
      <Section title="Price and time">
        <Field label="Price (KES)" name="price_kes" error={errors.price_kes} optional hint="Leave empty to show “Price on request”."><TextInput name="price_kes" type="number" min="0" step="any" inputMode="decimal" defaultValue={s?.price_kes ?? ""} error={errors.price_kes} /></Field>
        <Field label="Price note" name="price_note" error={errors.price_note} optional hint="Shown before the price, e.g. “from”."><TextInput name="price_note" defaultValue={s?.price_note ?? ""} error={errors.price_note} maxLength={80} /></Field>
        <Field label="Duration (minutes)" name="duration_minutes" error={errors.duration_minutes} optional><TextInput name="duration_minutes" type="number" min="1" step="1" inputMode="numeric" defaultValue={s?.duration_minutes ?? ""} error={errors.duration_minutes} /></Field>
        <Field label="Display order" name="sort_order" error={errors.sort_order} hint="Smaller numbers come first."><TextInput name="sort_order" type="number" min="0" step="1" defaultValue={s?.sort_order ?? 0} error={errors.sort_order} /></Field>
      </Section>
      <Section title="Visibility">
        <Check name="is_published" label="Published" hint="Show this service on the Grooming page." defaultChecked={s?.is_published} />
        <Check name="is_available" label="Taking bookings" hint="Untick to show “not taking bookings right now”." defaultChecked={s?.is_available ?? true} />
      </Section>
      <FormBanner state={state} />
      <SubmitButton pending={pending}>{s ? "Save changes" : "Create service"}</SubmitButton>
    </form>
  );
}

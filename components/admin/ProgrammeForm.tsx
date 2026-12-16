"use client";

import { saveProgrammeAction } from "@/lib/admin/actions/services";
import type { TrainingProgramme } from "@/types/database";
import { Check, Field, FormBanner, Section, SelectInput, SubmitButton, TextArea, TextInput } from "./fields";
import { useServerForm } from "./useServerForm";

export function ProgrammeForm({ programme, trainers }: { programme?: TrainingProgramme; trainers: { id: string; name: string }[] }) {
  const { state, pending, onSubmit, errors } = useServerForm(saveProgrammeAction);
  const p = programme;
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {p && <input type="hidden" name="id" value={p.id} />}
      <Section title="Programme">
        <Field label="Name" name="name" error={errors.name}><TextInput name="name" defaultValue={p?.name} error={errors.name} required maxLength={120} placeholder="e.g. Basic Obedience" /></Field>
        <Field label="Web address" name="slug" error={errors.slug} optional hint="Leave blank to create it automatically."><TextInput name="slug" defaultValue={p?.slug ?? ""} error={errors.slug} /></Field>
        <Field label="Description" name="description" error={errors.description} optional className="sm:col-span-2"><TextArea name="description" rows={3} defaultValue={p?.description ?? ""} error={errors.description} /></Field>
        <Field label="Benefits / what is covered" name="benefits" error={errors.benefits} optional className="sm:col-span-2" hint="One per line.">
          <TextArea name="benefits" rows={4} defaultValue={(p?.benefits ?? []).join("\n")} error={errors.benefits} />
        </Field>
      </Section>
      <Section title="Details">
        <Field label="Level" name="level" optional>
          <SelectInput name="level" defaultValue={p?.level ?? ""}>
            <option value="">Not specified</option><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option><option value="all">All levels</option>
          </SelectInput>
        </Field>
        <Field label="Trainer" name="trainer_id" optional hint="Add people under Trainers in the menu.">
          <SelectInput name="trainer_id" defaultValue={p?.trainer_id ?? ""}><option value="">Not specified</option>{trainers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</SelectInput>
        </Field>
        <Field label="Length (weeks)" name="duration_weeks" error={errors.duration_weeks} optional><TextInput name="duration_weeks" type="number" min="1" step="1" inputMode="numeric" defaultValue={p?.duration_weeks ?? ""} error={errors.duration_weeks} /></Field>
        <Field label="Number of sessions" name="sessions_count" error={errors.sessions_count} optional><TextInput name="sessions_count" type="number" min="1" step="1" inputMode="numeric" defaultValue={p?.sessions_count ?? ""} error={errors.sessions_count} /></Field>
        <Field label="Price (KES)" name="price_kes" error={errors.price_kes} optional hint="Leave empty to show “Price on request”."><TextInput name="price_kes" type="number" min="0" step="any" inputMode="decimal" defaultValue={p?.price_kes ?? ""} error={errors.price_kes} /></Field>
        <Field label="Price note" name="price_note" error={errors.price_note} optional><TextInput name="price_note" defaultValue={p?.price_note ?? ""} error={errors.price_note} maxLength={80} placeholder="e.g. per package" /></Field>
        <Field label="Display order" name="sort_order" error={errors.sort_order} hint="Smaller numbers come first."><TextInput name="sort_order" type="number" min="0" step="1" defaultValue={p?.sort_order ?? 0} error={errors.sort_order} /></Field>
      </Section>
      <Section title="Visibility">
        <Check name="is_published" label="Published" hint="Show this programme on the Training page." defaultChecked={p?.is_published} />
        <Check name="is_available" label="Taking enrolments" hint="Untick to show “not taking bookings right now”." defaultChecked={p?.is_available ?? true} />
      </Section>
      <FormBanner state={state} />
      <SubmitButton pending={pending}>{p ? "Save changes" : "Create programme"}</SubmitButton>
    </form>
  );
}

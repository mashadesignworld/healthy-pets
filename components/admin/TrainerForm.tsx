"use client";

import { saveTrainerAction } from "@/lib/admin/actions/services";
import type { Trainer } from "@/types/database";
import { Check, Field, FormBanner, Section, SubmitButton, TextArea, TextInput } from "./fields";
import { useServerForm } from "./useServerForm";

export function TrainerForm({ trainer }: { trainer?: Trainer }) {
  const { state, pending, onSubmit, errors } = useServerForm(saveTrainerAction);
  const t = trainer;
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {t && <input type="hidden" name="id" value={t.id} />}
      <Section title="Team member" description="Shown on the Training and About pages.">
        <Field label="Name" name="name" error={errors.name}><TextInput name="name" defaultValue={t?.name} error={errors.name} required maxLength={120} /></Field>
        <Field label="Role" name="role_title" error={errors.role_title} optional><TextInput name="role_title" defaultValue={t?.role_title ?? ""} error={errors.role_title} placeholder="e.g. Head trainer" /></Field>
        <Field label="About" name="bio" error={errors.bio} optional className="sm:col-span-2"><TextArea name="bio" rows={4} defaultValue={t?.bio ?? ""} error={errors.bio} /></Field>
        <Field label="Specialties" name="specialties" error={errors.specialties} optional className="sm:col-span-2" hint="Separate with commas, e.g. Obedience, Puppy training, Recall.">
          <TextInput name="specialties" defaultValue={(t?.specialties ?? []).join(", ")} error={errors.specialties} />
        </Field>
        <Field label="Display order" name="sort_order" error={errors.sort_order} hint="Smaller numbers come first."><TextInput name="sort_order" type="number" min="0" step="1" defaultValue={t?.sort_order ?? 0} error={errors.sort_order} /></Field>
        <Check name="is_active" label="Show on the website" defaultChecked={t?.is_active ?? true} />
      </Section>
      <FormBanner state={state} />
      <SubmitButton pending={pending}>{t ? "Save changes" : "Add team member"}</SubmitButton>
    </form>
  );
}

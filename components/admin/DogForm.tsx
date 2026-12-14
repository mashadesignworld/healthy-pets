"use client";

import { saveDogAction } from "@/lib/admin/actions/dogs";
import type { Dog } from "@/types/database";
import { Check, Field, FormBanner, Section, SelectInput, SubmitButton, TextArea, TextInput } from "./fields";
import { useServerForm } from "./useServerForm";

export function DogForm({ dog, breeders }: { dog?: Dog; breeders: { id: string; name: string }[] }) {
  const { state, pending, onSubmit, errors } = useServerForm(saveDogAction);
  const d = dog;
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {d && <input type="hidden" name="id" value={d.id} />}

      <Section title="Basics">
        <Field label="Name" name="name" error={errors.name}><TextInput name="name" defaultValue={d?.name} error={errors.name} required maxLength={80} /></Field>
        <Field label="Breed" name="breed" error={errors.breed}><TextInput name="breed" defaultValue={d?.breed} error={errors.breed} required maxLength={80} placeholder="e.g. Belgian Malinois" /></Field>
        <Field label="Gender" name="gender" error={errors.gender}>
          <SelectInput name="gender" defaultValue={d?.gender ?? ""} error={errors.gender}>
            <option value="" disabled>Choose…</option><option value="male">Male</option><option value="female">Female</option>
          </SelectInput>
        </Field>
        <Field label="Date of birth" name="date_of_birth" error={errors.date_of_birth} hint="If you only know the age, estimate the date.">
          <TextInput name="date_of_birth" type="date" defaultValue={d?.date_of_birth} error={errors.date_of_birth} />
        </Field>
        <Field label="Location" name="location" error={errors.location} optional><TextInput name="location" defaultValue={d?.location ?? ""} error={errors.location} placeholder="e.g. Nairobi" /></Field>
        <Field label="Web address" name="slug" error={errors.slug} optional hint="Leave blank to create it automatically. Lowercase letters, numbers and hyphens.">
          <TextInput name="slug" defaultValue={d?.slug ?? ""} error={errors.slug} placeholder="simba-belgian-malinois" />
        </Field>
      </Section>

      <Section title="Listing and price">
        <Field label="Listing type" name="listing_type">
          <SelectInput name="listing_type" defaultValue={d?.listing_type ?? "sale"}><option value="sale">For sale</option><option value="adoption">Adoption</option></SelectInput>
        </Field>
        <Field label="Availability" name="availability">
          <SelectInput name="availability" defaultValue={d?.availability ?? "available"}>
            <option value="available">Available</option><option value="reserved">Reserved</option><option value="sold">Sold</option><option value="unavailable">Not available</option>
          </SelectInput>
        </Field>
        <Field label="Price (KES)" name="price_kes" error={errors.price_kes} optional hint="Leave empty to show “Price on request”.">
          <TextInput name="price_kes" type="number" min="0" step="any" inputMode="decimal" defaultValue={d?.price_kes ?? ""} error={errors.price_kes} />
        </Field>
        <Field label="Breeder / seller" name="breeder_id" error={errors.breeder_id} optional hint="Add breeders under Breeders in the menu.">
          <SelectInput name="breeder_id" defaultValue={d?.breeder_id ?? ""}>
            <option value="">None (listed by us)</option>
            {breeders.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </SelectInput>
        </Field>
      </Section>

      <Section title="About this dog">
        <Field label="Temperament" name="temperament" error={errors.temperament} optional className="sm:col-span-2"><TextArea name="temperament" rows={2} defaultValue={d?.temperament ?? ""} error={errors.temperament} placeholder="e.g. Friendly, energetic, good with children" /></Field>
        <Field label="Description" name="description" error={errors.description} optional className="sm:col-span-2"><TextArea name="description" rows={5} defaultValue={d?.description ?? ""} error={errors.description} /></Field>
      </Section>

      <Section title="Health documentation" description="Only tick these if you hold the paperwork. The website shows “vaccinated” or “health checked” only when they are ticked, and the details are required.">
        <div className="space-y-3 sm:col-span-2">
          <Check name="vaccination_documented" label="Vaccination is documented" defaultChecked={d?.vaccination_documented} />
          <Field label="Vaccination details" name="vaccination_details" error={errors.vaccination_details} optional><TextArea name="vaccination_details" rows={2} defaultValue={d?.vaccination_details ?? ""} error={errors.vaccination_details} placeholder="What was given, when, and by which vet" /></Field>
        </div>
        <div className="space-y-3 sm:col-span-2">
          <Check name="health_check_documented" label="A health check is documented" defaultChecked={d?.health_check_documented} />
          <Field label="Health check details" name="health_check_details" error={errors.health_check_details} optional><TextArea name="health_check_details" rows={2} defaultValue={d?.health_check_details ?? ""} error={errors.health_check_details} placeholder="What was checked, when, and by whom" /></Field>
        </div>
      </Section>

      <Section title="Visibility">
        <Check name="is_published" label="Published" hint="Show this dog on the website. Leave unticked to keep it as a draft." defaultChecked={d?.is_published} />
        <Check name="is_featured" label="Featured" hint="Show near the top and on the homepage." defaultChecked={d?.is_featured} />
      </Section>

      <FormBanner state={state} />
      <SubmitButton pending={pending}>{d ? "Save changes" : "Create dog"}</SubmitButton>
    </form>
  );
}

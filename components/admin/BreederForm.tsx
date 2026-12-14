"use client";

import { saveBreederAction } from "@/lib/admin/actions/breeders";
import type { Breeder } from "@/types/database";
import { Check, Field, FormBanner, Section, SubmitButton, TextArea, TextInput } from "./fields";
import { useServerForm } from "./useServerForm";

type Contact = { phone: string | null; email: string | null; address: string | null; internal_notes: string | null } | null;

export function BreederForm({ breeder, contact, isAdmin }: { breeder?: Breeder; contact?: Contact; isAdmin: boolean }) {
  const { state, pending, onSubmit, errors } = useServerForm(saveBreederAction);
  const b = breeder;
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {b && <input type="hidden" name="id" value={b.id} />}

      <Section title="Public details" description="Shown on the website next to the dog.">
        <Field label="Name" name="name" error={errors.name}><TextInput name="name" defaultValue={b?.name} error={errors.name} required maxLength={120} /></Field>
        <Field label="Location" name="location" error={errors.location} optional><TextInput name="location" defaultValue={b?.location ?? ""} error={errors.location} /></Field>
        <Field label="About" name="description" error={errors.description} optional className="sm:col-span-2"><TextArea name="description" rows={3} defaultValue={b?.description ?? ""} error={errors.description} /></Field>
        <Check name="is_active" label="Active" hint="Inactive breeders are hidden from the website." defaultChecked={b?.is_active ?? true} />
      </Section>

      <Section title="Private contact details" description="Only staff can see these. They are never shown on the website.">
        <Field label="Phone" name="phone" error={errors.phone} optional><TextInput name="phone" defaultValue={contact?.phone ?? ""} error={errors.phone} /></Field>
        <Field label="Email" name="email" error={errors.email} optional><TextInput name="email" type="email" defaultValue={contact?.email ?? ""} error={errors.email} /></Field>
        <Field label="Address" name="address" error={errors.address} optional className="sm:col-span-2"><TextInput name="address" defaultValue={contact?.address ?? ""} error={errors.address} /></Field>
        <Field label="Internal notes" name="internal_notes" error={errors.internal_notes} optional className="sm:col-span-2"><TextArea name="internal_notes" rows={3} defaultValue={contact?.internal_notes ?? ""} error={errors.internal_notes} /></Field>
      </Section>

      <Section title="Verification" description="A breeder is shown as “verified” only after an administrator has checked them and recorded how.">
        {isAdmin ? (
          <>
            <Check name="is_verified" label="Verified breeder" defaultChecked={b?.is_verified} />
            <Field label="Verification notes" name="verification_notes" error={errors.verification_notes} className="sm:col-span-2" hint="What was checked, when and how. Required to verify. Only staff can see this.">
              <TextArea name="verification_notes" rows={3} defaultValue={b?.verification_notes ?? ""} error={errors.verification_notes} />
            </Field>
          </>
        ) : (
          <p className="text-sm text-muted sm:col-span-2">
            Status: <strong>{b?.is_verified ? "Verified" : "Not verified"}</strong>. Only an administrator can change verification.
          </p>
        )}
      </Section>

      <FormBanner state={state} />
      <SubmitButton pending={pending}>{b ? "Save changes" : "Create breeder"}</SubmitButton>
    </form>
  );
}

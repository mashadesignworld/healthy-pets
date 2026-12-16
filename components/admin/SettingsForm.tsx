"use client";

import { saveSettingsAction } from "@/lib/admin/actions/settings";
import type { SettingsFormValues } from "@/lib/admin/ops-content";
import { Field, FormBanner, Section, SubmitButton, TextInput } from "./fields";
import { useServerForm } from "./useServerForm";

const ROWS = 7;

export function SettingsForm({ values }: { values: SettingsFormValues }) {
  const { state, pending, onSubmit, errors } = useServerForm(saveSettingsAction);
  const hours = Array.from({ length: ROWS }, (_, i) => values.hours[i] ?? { days: "", time: "" });
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <Section title="Contact" description="Shown in the footer, on the Contact page, and used by every WhatsApp button.">
        <Field label="WhatsApp number" name="whatsapp_number" error={errors.whatsapp_number} hint="Type it normally, e.g. 0723 914 651. We convert it for WhatsApp.">
          <TextInput name="whatsapp_number" defaultValue={values.whatsapp} error={errors.whatsapp_number} inputMode="tel" />
        </Field>
        <Field label="Phone number (shown to visitors)" name="phone" error={errors.phone}><TextInput name="phone" defaultValue={values.phone} error={errors.phone} inputMode="tel" /></Field>
        <Field label="Email" name="email" error={errors.email} optional hint="Leave empty to hide the email address."><TextInput name="email" type="email" defaultValue={values.email} error={errors.email} /></Field>
        <Field label="Address" name="address" error={errors.address}><TextInput name="address" defaultValue={values.address} error={errors.address} /></Field>
      </Section>

      <Section title="Opening hours" description="Leave every row empty to hide opening hours. Each row needs both the days and the times.">
        {hours.map((h, i) => (
          <div key={i} className="grid gap-3 sm:col-span-2 sm:grid-cols-2">
            <Field label={`Days ${i + 1}`} name={`hours_days_${i}`} error={errors[`hours_${i}`]} optional><TextInput name={`hours_days_${i}`} defaultValue={h.days} placeholder={i === 0 ? "e.g. Monday to Saturday" : ""} /></Field>
            <Field label={`Times ${i + 1}`} name={`hours_time_${i}`} optional><TextInput name={`hours_time_${i}`} defaultValue={h.time} placeholder={i === 0 ? "e.g. 8:00 am – 6:00 pm" : ""} /></Field>
          </div>
        ))}
      </Section>

      <Section title="Social media" description="Full links starting with https://. Leave empty to hide an icon.">
        <Field label="Facebook" name="facebook" error={errors.facebook} optional><TextInput name="facebook" type="url" defaultValue={values.social.facebook} error={errors.facebook} placeholder="https://www.facebook.com/…" /></Field>
        <Field label="Instagram" name="instagram" error={errors.instagram} optional><TextInput name="instagram" type="url" defaultValue={values.social.instagram} error={errors.instagram} placeholder="https://www.instagram.com/…" /></Field>
        <Field label="TikTok" name="tiktok" error={errors.tiktok} optional><TextInput name="tiktok" type="url" defaultValue={values.social.tiktok} error={errors.tiktok} placeholder="https://www.tiktok.com/@…" /></Field>
        <Field label="YouTube" name="youtube" error={errors.youtube} optional><TextInput name="youtube" type="url" defaultValue={values.social.youtube} error={errors.youtube} placeholder="https://www.youtube.com/@…" /></Field>
      </Section>

      <FormBanner state={state} />
      <SubmitButton pending={pending}>Save settings</SubmitButton>
    </form>
  );
}

"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { contactSchema, type ContactInput } from "@/lib/validations/contact";
import { cn } from "@/lib/utils/cn";

const input = "w-full rounded-xl border border-line bg-white px-4 py-3 text-ink aria-[invalid=true]:border-red-600";

function Field({ id, label, error, optional, children }: { id: string; label: string; error?: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-brand">
        {label} {optional && <span className="font-normal text-muted">(optional)</span>}
      </label>
      {children}
      {error && <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}

export function ContactForm() {
  const [status, setStatus] = useState<{ kind: "idle" } | { kind: "success" } | { kind: "error"; message: string }>({ kind: "idle" });
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ContactInput>({ resolver: zodResolver(contactSchema) });

  const onSubmit = async (values: ContactInput) => {
    setStatus({ kind: "idle" });
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
      reset();
      setStatus({ kind: "success" });
    } catch (e) {
      setStatus({ kind: "error", message: e instanceof Error ? e.message : "Something went wrong. Please try again." });
    }
  };

  if (status.kind === "success") {
    return (
      <div role="status" className="rounded-2xl bg-soft p-8 text-center">
        <CheckCircle2 className="mx-auto size-12 text-accent-700" aria-hidden="true" />
        <h3 className="mt-3 font-heading text-xl font-bold text-brand">Message sent</h3>
        <p className="mt-1 text-muted">Thank you. We will get back to you soon. For a faster reply, message us on WhatsApp.</p>
        <button type="button" onClick={() => setStatus({ kind: "idle" })} className="mt-4 text-sm font-semibold text-brand underline">Send another message</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* Honeypot: hidden from people, tempting to bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Leave this empty<input type="text" tabIndex={-1} autoComplete="off" {...register("website")} /></label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="c-name" label="Your name" error={errors.name?.message}>
          <input id="c-name" autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "c-name-error" : undefined} className={input} {...register("name")} />
        </Field>
        <Field id="c-email" label="Email" error={errors.email?.message}>
          <input id="c-email" type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "c-email-error" : undefined} className={input} {...register("email")} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="c-phone" label="Phone" optional error={errors.phone?.message}>
          <input id="c-phone" type="tel" autoComplete="tel" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "c-phone-error" : undefined} className={input} {...register("phone")} />
        </Field>
        <Field id="c-subject" label="Subject" optional error={errors.subject?.message}>
          <input id="c-subject" aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? "c-subject-error" : undefined} className={input} {...register("subject")} />
        </Field>
      </div>
      <Field id="c-message" label="Message" error={errors.message?.message}>
        <textarea id="c-message" rows={6} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "c-message-error" : undefined} className={input} {...register("message")} />
      </Field>

      {status.kind === "error" && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{status.message}</p>}

      <button type="submit" disabled={isSubmitting} className={cn("rounded-full bg-brand px-7 py-3.5 font-semibold text-white hover:bg-brand-700 disabled:opacity-60")}>
        {isSubmitting ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

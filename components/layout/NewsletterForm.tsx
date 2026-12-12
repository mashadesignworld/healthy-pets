"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { newsletterSchema, type NewsletterInput } from "@/lib/validations/newsletter";

type Status = { kind: "idle" } | { kind: "success" } | { kind: "error"; message: string };

export function NewsletterForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterInput>({ resolver: zodResolver(newsletterSchema) });

  const onSubmit = async (values: NewsletterInput) => {
    setStatus({ kind: "idle" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
      reset();
      setStatus({ kind: "success" });
    } catch (err) {
      setStatus({ kind: "error", message: err instanceof Error ? err.message : "Something went wrong. Please try again." });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="flex overflow-hidden rounded-full bg-white p-1">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          autoComplete="email"
          placeholder="Your email address"
          aria-invalid={Boolean(errors.email)}
          aria-describedby="newsletter-feedback"
          className="min-w-0 flex-1 bg-transparent px-4 text-sm text-ink placeholder:text-muted/80 focus-visible:outline-none"
          {...register("email")}
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-brand-950 hover:bg-accent-300 disabled:opacity-60"
        >
          {isSubmitting ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      <p id="newsletter-feedback" role="status" aria-live="polite" className="mt-2 min-h-5 text-sm">
        {errors.email && <span className="text-red-300">{errors.email.message}</span>}
        {status.kind === "success" && <span className="text-emerald-300">Thanks for subscribing.</span>}
        {status.kind === "error" && <span className="text-red-300">{status.message}</span>}
      </p>
    </form>
  );
}

"use client";

import { Container } from "@/components/shared/Container";
import { buttonStyles } from "@/components/shared/buttonStyles";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="bg-soft py-24">
      <Container className="max-w-xl text-center">
        <h1 className="text-3xl font-bold text-brand">Something went wrong</h1>
        <p className="mt-3 text-muted">This page failed to load. Try again, or message us on WhatsApp if it keeps happening.</p>
        <button type="button" onClick={reset} className={buttonStyles({ variant: "brand", className: "mt-8" })}>
          Try again
        </button>
      </Container>
    </section>
  );
}

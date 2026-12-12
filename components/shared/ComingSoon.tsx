import Link from "next/link";
import { Container } from "./Container";
import { WhatsAppButton } from "./WhatsAppButton";
import { buttonStyles } from "./buttonStyles";

/** Temporary page body used by routes that are built in later phases. */
export function ComingSoon({ title, description, phase }: { title: string; description: string; phase: string }) {
  return (
    <section className="bg-soft py-20 sm:py-28">
      <Container className="max-w-2xl text-center">
        <h1 className="text-3xl font-bold text-brand sm:text-4xl">{title}</h1>
        <p className="mt-4 text-lg text-muted">{description}</p>
        <p className="mt-2 text-sm text-muted">This page is built in {phase}.</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/" className={buttonStyles({ variant: "brand" })}>
            Back to home
          </Link>
          <WhatsAppButton>Chat on WhatsApp</WhatsAppButton>
        </div>
      </Container>
    </section>
  );
}

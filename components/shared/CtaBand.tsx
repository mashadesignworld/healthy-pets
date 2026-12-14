import { Container } from "./Container";
import { WhatsAppButton } from "./WhatsAppButton";

export function CtaBand({ title, text, message, label = "Chat on WhatsApp" }: { title: string; text: string; message: string; label?: string }) {
  return (
    <section className="dark-surface bg-brand text-white">
      <Container className="flex flex-col items-start justify-between gap-5 py-10 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className="mt-1 max-w-xl text-white/85">{text}</p>
        </div>
        <WhatsAppButton message={message} variant="primary" size="lg">{label}</WhatsAppButton>
      </Container>
    </section>
  );
}

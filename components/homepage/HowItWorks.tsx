import { howItWorks } from "@/lib/data/home";
import { AppIcon } from "@/components/shared/AppIcon";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";

export function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="bg-soft py-12 sm:py-16">
      <Container>
        <SectionHeading id="how-heading" title="How enquiring works" subtitle="No checkout and no online payment. Everything is arranged with you on WhatsApp." />
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {howItWorks.map((step, i) => (
            <li key={step.title} className="relative rounded-2xl bg-white p-6 shadow-card">
              <span className="absolute right-5 top-4 font-heading text-4xl font-extrabold text-brand/10" aria-hidden="true">
                {i + 1}
              </span>
              <span className="grid size-12 place-items-center rounded-full bg-brand text-white">
                <AppIcon name={step.icon} className="size-6" />
              </span>
              <h3 className="mt-4 font-heading text-lg font-bold text-brand">
                <span className="sr-only">Step {i + 1}: </span>
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

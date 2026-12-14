import type { Metadata } from "next";
import { fallbackCards, getTrainers, getTrainingProgrammes, TRAINING_FALLBACK } from "@/lib/data/services";
import { getSiteSettings } from "@/lib/data/settings";
import { safe } from "@/lib/data/safe";
import { trainingBenefits, trainingFaqs, trainingIntro, trainingMethod } from "@/lib/content/service-copy";
import { BUCKETS, publicImageUrl } from "@/lib/supabase/storage";
import { messages } from "@/lib/whatsapp";
import { AppIcon } from "@/components/shared/AppIcon";
import { Container } from "@/components/shared/Container";
import { CtaBand } from "@/components/shared/CtaBand";
import { FaqList } from "@/components/shared/FaqList";
import { JsonLd, faqJsonLd } from "@/components/shared/JsonLd";
import { PageHeader } from "@/components/shared/PageHeader";
import { Photo } from "@/components/shared/Photo";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { ServiceCard } from "@/components/services/ServiceCard";
import { TrainerCard } from "@/components/services/TrainerCard";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Dog Training",
  description: "Dog training programmes from puppy foundations to advanced obedience. Ask for packages and pricing on WhatsApp.",
  alternates: { canonical: "/training" },
};

export default async function TrainingPage() {
  const [programmes, trainers, settings] = await Promise.all([safe(getTrainingProgrammes), safe(getTrainers), getSiteSettings()]);
  const cards = programmes.ok && programmes.data.length > 0 ? programmes.data : fallbackCards(TRAINING_FALLBACK);
  const team = trainers.ok ? trainers.data : [];
  const gallery = settings.trainingGallery
    .map((g) => ({ url: publicImageUrl(BUCKETS.site, g.path), caption: g.caption }))
    .filter((g): g is { url: string; caption: string | undefined } => Boolean(g.url));

  return (
    <>
      <JsonLd data={faqJsonLd(trainingFaqs)} />
      <PageHeader title="Dog Training" intro={trainingIntro} crumbs={[{ label: "Training" }]}>
        <WhatsAppButton message={messages.training()} variant="primary" size="lg">Ask about training</WhatsAppButton>
      </PageHeader>

      <section aria-labelledby="programmes-h" className="py-12 sm:py-16">
        <Container>
          <SectionHeading id="programmes-h" title="Training programmes" subtitle="Tap a programme to ask for packages and pricing." />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((p) => (
              <li key={p.id}>
                <ServiceCard service={p} icon="cap" message={messages.training(p.name)} ctaLabel="Enquire on WhatsApp" />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="benefits-h" className="bg-soft py-12 sm:py-16">
        <Container>
          <SectionHeading id="benefits-h" title="Why train your dog" />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trainingBenefits.map((b) => (
              <li key={b} className="flex items-center gap-3 rounded-2xl bg-white p-5 shadow-card">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand text-white"><AppIcon name="heart" className="size-5" /></span>
                <span className="font-semibold text-brand">{b}</span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="method-h" className="py-12 sm:py-16">
        <Container>
          <SectionHeading id="method-h" title="How we train" />
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {trainingMethod.map((m, i) => (
              <li key={m.title} className="rounded-2xl border border-line p-6">
                <span className="font-heading text-3xl font-extrabold text-brand/20" aria-hidden="true">{i + 1}</span>
                <h3 className="mt-1 font-heading text-lg font-bold text-brand"><span className="sr-only">Step {i + 1}: </span>{m.title}</h3>
                <p className="mt-1.5 text-sm text-muted">{m.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {team.length > 0 && (
        <section aria-labelledby="trainers-h" className="bg-soft py-12 sm:py-16">
          <Container>
            <SectionHeading id="trainers-h" title="Meet your trainers" />
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {team.map((t) => <li key={t.id}><TrainerCard trainer={t} /></li>)}
            </ul>
          </Container>
        </section>
      )}

      {gallery.length > 0 && (
        <section aria-labelledby="gallery-h" className="py-12 sm:py-16">
          <Container>
            <SectionHeading id="gallery-h" title="In training" />
            <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
              {gallery.map((g) => (
                <li key={g.url}>
                  <Photo src={g.url} alt={g.caption ?? "Dog training session"} sizes="(min-width: 768px) 25vw, 50vw" className="aspect-square rounded-xl" />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <section aria-labelledby="faq-h" className="bg-soft py-12 sm:py-16">
        <Container className="max-w-3xl">
          <SectionHeading id="faq-h" title="Training FAQs" />
          <div className="mt-8"><FaqList faqs={trainingFaqs} /></div>
        </Container>
      </section>

      <CtaBand title="Start training today" text="Tell us your dog’s age and what you would like to work on. We will suggest the right programme." message={messages.training()} />
    </>
  );
}

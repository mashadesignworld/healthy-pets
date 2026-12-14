import type { Metadata } from "next";
import { fallbackCards, getGroomingServices, GROOMING_FALLBACK } from "@/lib/data/services";
import { getSiteSettings } from "@/lib/data/settings";
import { safe } from "@/lib/data/safe";
import { groomingFaqs, groomingIntro } from "@/lib/content/service-copy";
import { messages } from "@/lib/whatsapp";
import { BeforeAfter } from "@/components/shared/BeforeAfter";
import { Container } from "@/components/shared/Container";
import { CtaBand } from "@/components/shared/CtaBand";
import { FaqList } from "@/components/shared/FaqList";
import { JsonLd, faqJsonLd } from "@/components/shared/JsonLd";
import { PageHeader } from "@/components/shared/PageHeader";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { ServiceCard } from "@/components/services/ServiceCard";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Dog Grooming",
  description: "Professional dog grooming: baths, full grooming, puppy grooming, nail trimming, ear cleaning and coat care. Book on WhatsApp.",
  alternates: { canonical: "/grooming" },
};

export default async function GroomingPage() {
  const [result, settings] = await Promise.all([safe(getGroomingServices), getSiteSettings()]);
  const cards = result.ok && result.data.length > 0 ? result.data : fallbackCards(GROOMING_FALLBACK);

  return (
    <>
      <JsonLd data={faqJsonLd(groomingFaqs)} />
      <PageHeader title="Dog Grooming" intro={groomingIntro} crumbs={[{ label: "Grooming" }]}>
        <WhatsAppButton message={messages.grooming()} variant="primary" size="lg">Book on WhatsApp</WhatsAppButton>
      </PageHeader>

      <section aria-labelledby="packages-h" className="py-12 sm:py-16">
        <Container>
          <SectionHeading id="packages-h" title="Grooming packages" subtitle="Tap a service to ask about availability and pricing." />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((s) => (
              <li key={s.id}>
                <ServiceCard service={s} icon="scissors" message={messages.grooming(s.name)} ctaLabel="Enquire on WhatsApp" />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {settings.groomingGallery.length > 0 && (
        <section aria-labelledby="results-h" className="bg-soft py-12 sm:py-16">
          <Container>
            <SectionHeading id="results-h" title="Before and after" subtitle="Real results from our grooming appointments." />
            <div className="mt-8"><BeforeAfter pairs={settings.groomingGallery} /></div>
          </Container>
        </section>
      )}

      <section aria-labelledby="faq-h" className="py-12 sm:py-16">
        <Container className="max-w-3xl">
          <SectionHeading id="faq-h" title="Grooming FAQs" />
          <div className="mt-8"><FaqList faqs={groomingFaqs} /></div>
        </Container>
      </section>

      <CtaBand title="Ready to book?" text="Message us your dog’s breed and the service you want. We reply with dates and a price." message={messages.grooming()} />
    </>
  );
}

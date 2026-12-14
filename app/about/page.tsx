import type { Metadata } from "next";
import { siteConfig } from "@/lib/config/site";
import { getTrainers } from "@/lib/data/services";
import { safe } from "@/lib/data/safe";
import { messages } from "@/lib/whatsapp";
import { AppIcon } from "@/components/shared/AppIcon";
import { Container } from "@/components/shared/Container";
import { CtaBand } from "@/components/shared/CtaBand";
import { PageHeader } from "@/components/shared/PageHeader";
import { Photo } from "@/components/shared/Photo";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { TrainerCard } from "@/components/services/TrainerCard";
import type { IconName } from "@/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About Us",
  description: `About ${siteConfig.name}: raw food and treats made in Kenya, dogs from breeders we work with, and professional grooming and training.`,
  alternates: { canonical: "/about" },
};

// Placeholder copy: edit so it reflects the real story of the business.
const values: { icon: IconName; title: string; text: string }[] = [
  { icon: "shield", title: "Honesty", text: "We only say what we can back up. Health and vaccination details appear on a listing only when they are documented." },
  { icon: "heart", title: "Care first", text: "The wellbeing of every animal comes before a sale, whether it is a puppy, a dog in our care or a customer’s pet." },
  { icon: "bone", title: "Quality", text: "Our food and treats are made in Kenya and labelled with how to store them, so you know how to look after them." },
  { icon: "message", title: "Friendly support", text: "Talk to a real person on WhatsApp for advice, availability and help choosing what suits your pet." },
];

export default async function AboutPage() {
  const trainers = await safe(getTrainers);
  const team = trainers.ok ? trainers.data : [];

  return (
    <>
      <PageHeader title="About Us" intro="Everything your pet needs, from people who care about them." crumbs={[{ label: "About Us" }]} />

      <section aria-labelledby="story-h" className="py-12 sm:py-16">
        <Container className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 id="story-h" className="text-2xl font-bold text-brand sm:text-3xl">Our story</h2>
            <div className="mt-4 space-y-4 text-ink/90">
              <p>{siteConfig.name} is a Nairobi pet business based in Utawala, Nairobi. We make raw food and treats in Kenya, list dogs and puppies from breeders we work with, and offer grooming and training for dogs.</p>
              <p>We wanted pet owners to find what they need in one place and to be able to ask a real person before they decide. That is why every product, dog and service on this site connects straight to a WhatsApp conversation with us.</p>
            </div>
          </div>
          <Photo src="/images/about.jpg" alt={`The ${siteConfig.name} team with a dog`} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] rounded-2xl shadow-card" fallback={<AppIcon name="paw" />} />
        </Container>
      </section>

      <section aria-labelledby="mv-h" className="bg-soft py-12 sm:py-16">
        <Container>
          <h2 id="mv-h" className="sr-only">Mission and vision</h2>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl bg-white p-7 shadow-card">
              <h3 className="font-heading text-xl font-bold text-brand">Our mission</h3>
              <p className="mt-2 text-ink/85">To make caring for your pet simple: good food, honest information and services you can trust, all in one place.</p>
            </div>
            <div className="rounded-2xl bg-white p-7 shadow-card">
              <h3 className="font-heading text-xl font-bold text-brand">Our vision</h3>
              <p className="mt-2 text-ink/85">A Kenya where every pet is well fed, well looked after and living with the right family.</p>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="values-h" className="py-12 sm:py-16">
        <Container>
          <SectionHeading id="values-h" title="What we stand for" />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <li key={v.title} className="rounded-2xl border border-line p-6">
                <span className="grid size-11 place-items-center rounded-full bg-brand text-white"><AppIcon name={v.icon} className="size-5" /></span>
                <h3 className="mt-4 font-heading text-lg font-bold text-brand">{v.title}</h3>
                <p className="mt-1.5 text-sm text-muted">{v.text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="care-h" className="bg-soft py-12 sm:py-16">
        <Container className="max-w-3xl">
          <h2 id="care-h" className="text-2xl font-bold text-brand sm:text-3xl">Our approach to responsible dog care</h2>
          <ul className="mt-5 space-y-3 text-ink/90">
            <li className="flex gap-3"><span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-accent-700" />A dog is never described as vaccinated, health-checked or verified unless we hold the documents.</li>
            <li className="flex gap-3"><span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-accent-700" />A breeder is shown as verified only after an administrator has checked and recorded how.</li>
            <li className="flex gap-3"><span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-accent-700" />We are happy to answer questions about a dog’s background before you decide.</li>
            <li className="flex gap-3"><span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-accent-700" />Our products are labelled “for animal consumption only” with storage instructions.</li>
          </ul>
        </Container>
      </section>

      {team.length > 0 && (
        <section aria-labelledby="team-h" className="py-12 sm:py-16">
          <Container>
            <SectionHeading id="team-h" title="Our team" />
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {team.map((t) => <li key={t.id}><TrainerCard trainer={t} /></li>)}
            </ul>
          </Container>
        </section>
      )}

      <CtaBand title="Let’s talk about your pet" text="Questions about a dog, a product or a service? Message us on WhatsApp." message={messages.general()} />
    </>
  );
}

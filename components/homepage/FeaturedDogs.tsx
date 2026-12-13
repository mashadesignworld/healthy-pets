import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getFeaturedDogs } from "@/lib/data/catalogue";
import { sampleDogs } from "@/lib/data/home";
import { sampleDogToCard } from "@/lib/data/mappers";
import { safe } from "@/lib/data/safe";
import { messages } from "@/lib/whatsapp";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { SampleBadge } from "@/components/shared/SampleBadge";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { buttonStyles } from "@/components/shared/buttonStyles";
import { DogCard } from "@/components/dogs/DogCard";

export async function FeaturedDogs() {
  const result = await safe(() => getFeaturedDogs(4));
  const demo = !result.ok && result.error === "not-configured";
  const dogs = result.ok ? result.data : demo ? sampleDogs.map(sampleDogToCard) : [];

  return (
    <section aria-labelledby="dogs-heading" className="py-12 sm:py-16">
      <Container>
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <SectionHeading id="dogs-heading" align="left" title="Meet Our Dogs" subtitle="Dogs and puppies from breeders we work with. Health details are shown only when documented." />
            {demo && <div className="mt-3"><SampleBadge>Sample listings</SampleBadge></div>}
          </div>
          <Link href="/dogs" className={buttonStyles({ variant: "brand" })}>
            View all dogs
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {dogs.length > 0 ? (
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {dogs.map((dog) => <li key={dog.id}><DogCard dog={dog} /></li>)}
          </ul>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-line bg-soft px-6 py-10 text-center">
            <p className="font-heading text-lg font-bold text-brand">New listings are added regularly</p>
            <p className="mx-auto mt-1 max-w-md text-muted">Message us on WhatsApp to ask which dogs and puppies are available now.</p>
            <div className="mt-4 flex justify-center"><WhatsAppButton message={messages.general()}>Ask on WhatsApp</WhatsAppButton></div>
          </div>
        )}
      </Container>
    </section>
  );
}

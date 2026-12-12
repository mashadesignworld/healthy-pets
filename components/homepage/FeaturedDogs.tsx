import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { sampleDogs } from "@/lib/data/home";
import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { SampleBadge } from "@/components/shared/SampleBadge";
import { buttonStyles } from "@/components/shared/buttonStyles";
import { DogCard } from "@/components/dogs/DogCard";

export function FeaturedDogs() {
  return (
    <section aria-labelledby="dogs-heading" className="py-12 sm:py-16">
      <Container>
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <SectionHeading id="dogs-heading" align="left" title="Meet Our Dogs" subtitle="Puppies and dogs from breeders we work with. Health details are shown only when documented." />
            <div className="mt-3">
              <SampleBadge>Sample listings</SampleBadge>
            </div>
          </div>
          <Link href="/dogs" className={buttonStyles({ variant: "brand" })}>
            View all dogs
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {sampleDogs.map((dog) => (
            <li key={dog.id}>
              <DogCard dog={dog} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

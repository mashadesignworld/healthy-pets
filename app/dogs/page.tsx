import type { Metadata } from "next";
import { DOG_AGES, getDogFilterOptions, getDogs } from "@/lib/data/catalogue";
import { safe } from "@/lib/data/safe";
import { first, num, oneOf, pageNumber, type SearchParams } from "@/lib/utils/params";
import { messages } from "@/lib/whatsapp";
import { Container } from "@/components/shared/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { EmptyState, ErrorState } from "@/components/shared/StateMessages";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { DogCard } from "@/components/dogs/DogCard";
import { DogFilters } from "@/components/dogs/DogFilters";

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const sp = await searchParams;
  return {
    title: "Dogs",
    description: "Browse dogs and puppies listed with Healthy Pets. Filter by breed, age, gender, location and price, then enquire on WhatsApp.",
    alternates: { canonical: "/dogs" },
    robots: Object.keys(sp).length > 0 ? { index: false, follow: true } : undefined,
  };
}

export default async function DogsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const values = {
    q: first(sp.q), breed: first(sp.breed), location: first(sp.location),
    age: oneOf(first(sp.age), DOG_AGES),
    gender: oneOf(first(sp.gender), ["male", "female"] as const),
    availability: oneOf(first(sp.availability), ["available", "reserved", "sold"] as const),
    type: oneOf(first(sp.type), ["sale", "adoption"] as const),
    min: num(sp.min), max: num(sp.max),
  };
  const result = await safe(async () => {
    const [list, options] = await Promise.all([getDogs({ ...values, page: pageNumber(sp.page) }), getDogFilterOptions()]);
    return { list, options };
  });

  return (
    <>
      <PageHeader title="Dogs" intro="Dogs and puppies from breeders we work with. Health details are shown only when they are documented." crumbs={[{ label: "Dogs" }]} />
      <Container className="py-8 sm:py-10">
        {!result.ok ? (
          <ErrorState reason={result.error} />
        ) : (
          <>
            <DogFilters breeds={result.data.options.breeds} locations={result.data.options.locations} values={values} />
            <p className="mt-6 text-sm text-muted" aria-live="polite">
              {result.data.list.total} {result.data.list.total === 1 ? "dog" : "dogs"}
            </p>
            <div className="mt-4">
              {result.data.list.items.length === 0 ? (
                <EmptyState title={Object.keys(sp).length ? "No dogs match your filters" : "No dogs are listed right now"}>
                  <p>New dogs are added regularly. Message us on WhatsApp to ask what is coming up.</p>
                  <div className="mt-4 flex justify-center">
                    <WhatsAppButton message={messages.general()}>Ask on WhatsApp</WhatsAppButton>
                  </div>
                </EmptyState>
              ) : (
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {result.data.list.items.map((dog) => (
                    <li key={dog.id}><DogCard dog={dog} /></li>
                  ))}
                </ul>
              )}
            </div>
            <Pagination page={result.data.list.page} totalPages={result.data.list.totalPages} basePath="/dogs" params={sp} />
          </>
        )}
      </Container>
    </>
  );
}

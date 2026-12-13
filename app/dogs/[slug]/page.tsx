import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeCheck, CircleHelp, MapPin, ShieldCheck } from "lucide-react";
import { siteConfig } from "@/lib/config/site";
import { getDogBySlug, getRelatedDogs } from "@/lib/data/catalogue";
import { safe } from "@/lib/data/safe";
import { messages } from "@/lib/whatsapp";
import { cn } from "@/lib/utils/cn";
import { AppIcon } from "@/components/shared/AppIcon";
import { Container } from "@/components/shared/Container";
import { ImageGallery } from "@/components/shared/ImageGallery";
import { PageHeader } from "@/components/shared/PageHeader";
import { ErrorState } from "@/components/shared/StateMessages";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { DogCard, dogAvailabilityLabels, dogPriceLabel } from "@/components/dogs/DogCard";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await safe(() => getDogBySlug(slug));
  if (!r.ok || !r.data) return { title: "Dog not found" };
  const d = r.data;
  const description = `${d.name}, ${d.breed}, ${d.ageLabel}${d.location ? ` in ${d.location}` : ""}. Enquire on WhatsApp with ${siteConfig.name}.`;
  return {
    title: `${d.name}, ${d.breed}`,
    description,
    alternates: { canonical: `/dogs/${d.slug}` },
    openGraph: { title: `${d.name}, ${d.breed}`, description, images: d.gallery[0] ? [{ url: d.gallery[0].url }] : undefined },
  };
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_1fr] gap-3 px-4 py-3 text-sm">
      <dt className="font-semibold text-brand">{label}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  );
}

export default async function DogPage({ params }: Props) {
  const { slug } = await params;
  const result = await safe(async () => {
    const dog = await getDogBySlug(slug);
    if (!dog) return null;
    return { dog, related: await getRelatedDogs(dog) };
  });

  if (!result.ok) {
    return (
      <>
        <PageHeader title="Dog" crumbs={[{ label: "Dogs", href: "/dogs" }]} />
        <Container className="py-10"><ErrorState reason={result.error} /></Container>
      </>
    );
  }
  if (!result.data) notFound();
  const { dog, related } = result.data;
  const status = dogAvailabilityLabels[dog.availability];
  const price = dogPriceLabel({ price: dog.price_kes, listingType: dog.listing_type });
  const whatsappLabel = `${dog.breed} (${dog.name})`;

  return (
    <>
      <PageHeader title={dog.name} intro={dog.breed} crumbs={[{ label: "Dogs", href: "/dogs" }, { label: dog.name }]} />
      <Container className="py-8 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <ImageGallery images={dog.gallery} fallback={<AppIcon name="dog" />} />

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn("rounded-full px-3 py-1 text-xs font-semibold", status.className)}>{status.label}</span>
              {dog.listing_type === "adoption" && <span className="rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">Adoption</span>}
            </div>
            <p className="mt-3 text-3xl font-extrabold text-brand">{price}</p>

            <dl className="mt-5 divide-y divide-line rounded-2xl border border-line">
              <Fact label="Breed">{dog.breed}</Fact>
              <Fact label="Age">{dog.ageLabel}</Fact>
              <Fact label="Gender"><span className="capitalize">{dog.gender}</span></Fact>
              {dog.location && <Fact label="Location"><span className="inline-flex items-center gap-1"><MapPin className="size-3.5" aria-hidden="true" />{dog.location}</span></Fact>}
              {dog.temperament && <Fact label="Temperament">{dog.temperament}</Fact>}
            </dl>

            <div className="mt-6">
              <WhatsAppButton message={messages.dog(whatsappLabel)} size="lg" className="w-full sm:w-auto">
                Enquire About This Dog
              </WhatsAppButton>
              <p className="mt-3 text-sm text-muted">We reply on WhatsApp with details about the dog and the purchase process.</p>
            </div>
          </div>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          {dog.description && (
            <section aria-labelledby="about-h">
              <h2 id="about-h" className="text-xl font-bold text-brand">About {dog.name}</h2>
              <p className="mt-3 whitespace-pre-line text-ink/90">{dog.description}</p>
            </section>
          )}

          <section aria-labelledby="health-h">
            <h2 id="health-h" className="text-xl font-bold text-brand">Health &amp; vaccination</h2>
            <ul className="mt-3 space-y-3">
              {([
                ["Vaccination", dog.vaccination_documented, dog.vaccination_details],
                ["Health check", dog.health_check_documented, dog.health_check_details],
              ] as const).map(([label, documented, details]) => (
                <li key={label} className="flex gap-3 rounded-2xl border border-line p-4">
                  {documented ? <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-700" aria-hidden="true" /> : <CircleHelp className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden="true" />}
                  <div>
                    <p className="font-semibold text-ink">{label}: {documented ? "documented" : "not documented yet"}</p>
                    <p className="text-sm text-muted">{documented ? details : "Ask us on WhatsApp what records are available for this dog."}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">We only describe a dog as vaccinated or health-checked when we hold documentation.</p>
          </section>

          <section aria-labelledby="breeder-h" className="lg:col-span-2">
            <h2 id="breeder-h" className="text-xl font-bold text-brand">Breeder / seller</h2>
            <div className="mt-3 flex items-start gap-3 rounded-2xl border border-line p-4">
              {dog.breeder?.is_verified ? <BadgeCheck className="mt-0.5 size-6 shrink-0 text-emerald-700" aria-hidden="true" /> : <CircleHelp className="mt-0.5 size-6 shrink-0 text-muted" aria-hidden="true" />}
              <div>
                <p className="font-semibold text-ink">{dog.breeder ? dog.breeder.name : `Listed by ${siteConfig.name}`}</p>
                {dog.breeder?.location && <p className="text-sm text-muted">{dog.breeder.location}</p>}
                <p className="mt-1 text-sm text-muted">
                  {dog.breeder?.is_verified
                    ? `Verified by ${siteConfig.name}${dog.breeder.verified_at ? ` on ${new Date(dog.breeder.verified_at).toLocaleDateString("en-KE", { dateStyle: "long" })}` : ""}.`
                    : dog.breeder ? "This breeder has not been verified yet." : "Ask us about the dog’s background and history."}
                </p>
              </div>
            </div>
          </section>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="more-h" className="mt-14">
            <h2 id="more-h" className="mb-5 text-xl font-bold text-brand">More {dog.breed} listings</h2>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((d) => <li key={d.id}><DogCard dog={d} /></li>)}
            </ul>
          </section>
        )}
      </Container>
    </>
  );
}

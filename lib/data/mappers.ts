import type { SampleDog, SampleProduct } from "@/types";
import type { CardDog, CardProduct } from "@/types/catalogue";

/** Used on the homepage only when no database is connected yet. */
export const sampleProductToCard = (p: SampleProduct): CardProduct => ({
  id: p.id, slug: p.slug, name: p.name, brand: p.brand, category: p.category, price: p.price,
  availability: p.availability, imageUrl: p.image, imageAlt: p.name,
});

export const sampleDogToCard = (d: SampleDog): CardDog => ({
  id: d.id, name: d.name, breed: d.breed, gender: d.gender === "Male" ? "male" : "female", ageLabel: d.age,
  location: d.location, price: null, listingType: "sale", availability: "available", imageUrl: d.image, isSample: true,
});

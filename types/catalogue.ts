import type { DogAvailability, DogListingType, ProductAvailability } from "@/types/database";

/** What a product card needs. Built from database rows (or the sample data when no database is connected). */
export type CardProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  category: string | null;
  price: number | null;
  availability: ProductAvailability;
  imageUrl?: string;
  imageAlt?: string;
};

export type CardDog = {
  id: string;
  slug?: string;            // undefined for sample dogs (no detail page)
  name: string;
  breed: string;
  gender: "male" | "female";
  ageLabel: string;
  location: string | null;
  price: number | null;
  listingType: DogListingType;
  availability: DogAvailability;
  imageUrl?: string;
  imageAlt?: string;
  vaccinationDocumented?: boolean;
  isSample?: boolean;
};

export type GalleryImage = { url: string; alt: string };

export type CardPost = {
  id: string;
  slug?: string;           // undefined for sample posts (no article page)
  title: string;
  excerpt: string | null;
  category: { name: string; slug: string } | null;
  imageUrl?: string;
  imageAlt?: string;
  publishedAt?: string;
  authorName?: string | null;
};

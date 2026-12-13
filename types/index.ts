export type IconName =
  | "paw" | "bag" | "scissors" | "cap" | "heart" | "shield"
  | "bone" | "bed" | "dog" | "book" | "message" | "search" | "list";

export type Availability = "in_stock" | "low_stock" | "out_of_stock" | "on_request";

export type SampleProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  /** null = price not set yet; the card shows "Price on request". */
  price: number | null;
  image?: string;
  icon: IconName;
  availability: Availability;
};

export type SampleDog = {
  id: string;
  name: string;
  breed: string;
  age: string;
  gender: "Male" | "Female";
  location: string;
  image?: string;
};

export type SamplePost = {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  image?: string;
};

export type SampleTestimonial = {
  id: string;
  name: string;
  quote: string;
  rating: number;
  avatar?: string;
};

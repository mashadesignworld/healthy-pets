/**
 * Hand-written row types matching supabase/migrations.
 * Once the project is linked you can generate exact types with `npm run db:types`
 * (writes types/supabase.ts) and switch over.
 */
export type UserRole = "customer" | "editor" | "admin";
export type DogGender = "male" | "female";
export type DogAvailability = "available" | "reserved" | "sold" | "unavailable";
export type DogListingType = "sale" | "adoption";
export type ProductAvailability = "in_stock" | "low_stock" | "out_of_stock" | "on_request";
export type PetType = "dog" | "cat";
export type PostStatus = "draft" | "published";

type Timestamps = { created_at: string; updated_at: string };

export type Profile = { id: string; full_name: string | null; role: UserRole; avatar_path: string | null } & Timestamps;

export type Breeder = {
  id: string; name: string; location: string | null; description: string | null;
  is_verified: boolean; verified_at: string | null; verification_notes: string | null; is_active: boolean;
} & Timestamps;

export type Dog = {
  id: string; slug: string; name: string; breed: string; gender: DogGender; date_of_birth: string;
  listing_type: DogListingType; availability: DogAvailability; price_kes: number | null;
  location: string | null; temperament: string | null; description: string | null;
  vaccination_documented: boolean; vaccination_details: string | null;
  health_check_documented: boolean; health_check_details: string | null;
  breeder_id: string | null; is_featured: boolean; is_published: boolean; created_by: string | null;
} & Timestamps;

export type DogImage = {
  id: string; dog_id: string; storage_path: string; alt_text: string | null;
  sort_order: number; is_primary: boolean; created_at: string;
};

export type ProductCategory = {
  id: string; parent_id: string | null; name: string; slug: string; description: string | null;
  image_path: string | null; sort_order: number; is_active: boolean;
} & Timestamps;

export type Product = {
  id: string; sku: string | null; slug: string; name: string; brand: string | null; category_id: string | null;
  pet_types: PetType[]; short_description: string | null; description: string | null;
  specifications: Record<string, unknown>; storage_instructions: string | null;
  price_kes: number | null; availability: ProductAvailability; stock_quantity: number | null;
  is_featured: boolean; is_published: boolean; created_by: string | null;
} & Timestamps;

export type ProductImage = {
  id: string; product_id: string; storage_path: string; alt_text: string | null;
  sort_order: number; is_primary: boolean; created_at: string;
};

export type ProductVariant = {
  id: string; product_id: string; name: string; sku: string | null; price_kes: number | null;
  availability: ProductAvailability; sort_order: number; is_active: boolean;
} & Timestamps;

export type GroomingService = {
  id: string; slug: string; name: string; description: string | null; inclusions: string[];
  price_kes: number | null; price_note: string | null; duration_minutes: number | null; image_path: string | null;
  is_available: boolean; is_published: boolean; sort_order: number;
} & Timestamps;

export type Trainer = {
  id: string; name: string; role_title: string | null; bio: string | null; photo_path: string | null;
  specialties: string[]; sort_order: number; is_active: boolean;
} & Timestamps;

export type TrainingProgramme = {
  id: string; slug: string; name: string; description: string | null;
  level: "beginner" | "intermediate" | "advanced" | "all" | null;
  duration_weeks: number | null; sessions_count: number | null; benefits: string[];
  price_kes: number | null; price_note: string | null; image_path: string | null; trainer_id: string | null;
  is_available: boolean; is_published: boolean; sort_order: number;
} & Timestamps;

export type BlogCategory = { id: string; name: string; slug: string; description: string | null; sort_order: number } & Timestamps;

export type BlogPost = {
  id: string; slug: string; title: string; excerpt: string | null; content: string;
  cover_image_path: string | null; cover_image_alt: string | null; category_id: string | null;
  author_id: string | null; author_name: string | null; status: PostStatus; published_at: string | null;
  is_featured: boolean; seo_title: string | null; seo_description: string | null;
} & Timestamps;

export type SiteSetting = { key: string; value: unknown; description: string | null; updated_at: string };

export type ContactEnquiry = {
  id: string; type: "contact" | "newsletter"; name: string | null; email: string | null; phone: string | null;
  subject: string | null; message: string | null; status: "new" | "read" | "handled"; created_at: string;
};

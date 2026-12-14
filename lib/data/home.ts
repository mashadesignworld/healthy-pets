/**
 * Homepage content. Products are the real Healthy Pets range; dogs, testimonials and articles are DEMONSTRATION data.
 * Replaced by Supabase queries in Phase 3. Photos are optional: drop files at the
 * paths below (inside /public) and they appear automatically; until then a branded
 * placeholder shows.
 */
import type { IconName, SampleDog, SamplePost, SampleProduct, SampleTestimonial } from "@/types";

export const trustItems: { icon: IconName; lines: [string, string] }[] = [
  { icon: "paw", lines: ["Verified Breeders", "& Healthy Puppies"] },
  { icon: "shield", lines: ["Premium Dog Food", "& Care Products"] },
  { icon: "scissors", lines: ["Professional", "Grooming Services"] },
  { icon: "cap", lines: ["Expert Training", "Programmes"] },
  { icon: "heart", lines: ["Trusted Care", "& Support"] },
];

export const categories: {
  title: string;
  description: string;
  cta: string;
  href: string;
  icon: IconName;
  image: string;
}[] = [
  { title: "Find a Dog", description: "Browse breeds & puppies", cta: "Explore Dogs", href: "/dogs", icon: "paw", image: "/images/categories/dogs.jpg" },
  { title: "Dog Food", description: "Raw food & treats", cta: "Shop Food", href: "/dog-food", icon: "bone", image: "/images/categories/dog-food.jpg" },
  { title: "Accessories & Care", description: "Toys, collars, beds & more", cta: "Browse Products", href: "/shop", icon: "bag", image: "/images/categories/accessories.jpg" },
  { title: "Grooming", description: "Pamper your dog", cta: "Book Grooming", href: "/grooming", icon: "scissors", image: "/images/categories/grooming.jpg" },
  { title: "Training", description: "Build good behaviour", cta: "Book Training", href: "/training", icon: "cap", image: "/images/categories/training.jpg" },
];

/** Real product range from the Healthy Pets labels. Prices and availability are not set yet; photos are the label artwork until product photos are added. */
export const sampleProducts: SampleProduct[] = [
  { id: "p1", slug: "chicken-feet", name: "Chicken Feet", brand: "Healthy Pets", category: "Raw Food", price: null, image: "/images/products/chicken-feet.jpg", icon: "bone", availability: "on_request" },
  { id: "p2", slug: "chicken-head", name: "Chicken Head", brand: "Healthy Pets", category: "Raw Food", price: null, image: "/images/products/chicken-head.jpg", icon: "bone", availability: "on_request" },
  { id: "p3", slug: "chicken-liver", name: "Chicken Liver", brand: "Healthy Pets", category: "Raw Food", price: null, image: "/images/products/chicken-liver.jpg", icon: "bone", availability: "on_request" },
  { id: "p4", slug: "chicken-pumpkin-treats", name: "Chicken & Pumpkin Treats", brand: "Healthy Pets", category: "Treats", price: null, image: "/images/products/chicken-pumpkin-treats.jpg", icon: "bone", availability: "on_request" },
  { id: "p5", slug: "chicken-carrot-treats", name: "Chicken & Carrot Treats", brand: "Healthy Pets", category: "Treats", price: null, image: "/images/products/chicken-carrot-treats.jpg", icon: "bone", availability: "on_request" },
  { id: "p6", slug: "goat-kapuras", name: "Goat Kapuras", brand: "Healthy Pets", category: "Raw Food", price: null, image: "/images/products/goat-kapuras.jpg", icon: "bone", availability: "on_request" },
  { id: "p7", slug: "meat-on-bone", name: "Meat On Bone", brand: "Healthy Pets", category: "Raw Food", price: null, image: "/images/products/meat-on-bone.jpg", icon: "bone", availability: "on_request" },
  { id: "p8", slug: "chicken-chunks", name: "Chicken Chunks", brand: "Healthy Pets", category: "Raw Food", price: null, image: "/images/products/chicken-chunks.jpg", icon: "bone", availability: "on_request" },
  { id: "p9", slug: "bone-meal", name: "Bone Meal", brand: "Healthy Pets", category: "Raw Food", price: null, image: "/images/products/bone-meal.jpg", icon: "bone", availability: "on_request" },
  { id: "p10", slug: "minced-meat", name: "Minced Meat", brand: "Healthy Pets", category: "Raw Food", price: null, image: "/images/products/minced-meat.jpg", icon: "bone", availability: "on_request" },
];

export const sampleDogs: SampleDog[] = [
  { id: "d1", name: "Simba", breed: "Belgian Malinois", age: "10 weeks", gender: "Male", location: "Nairobi", image: "/images/dogs/malinois.jpg" },
  { id: "d2", name: "Zuri", breed: "Caucasian Shepherd", age: "12 weeks", gender: "Female", location: "Nairobi", image: "/images/dogs/caucasian-shepherd.jpg" },
  { id: "d3", name: "Rex", breed: "German Shepherd", age: "5 months", gender: "Male", location: "Nairobi", image: "/images/dogs/german-shepherd.jpg" },
  { id: "d4", name: "Amber", breed: "Golden Retriever", age: "9 weeks", gender: "Female", location: "Nairobi", image: "/images/dogs/golden-retriever.jpg" },
];

export const whyChoosePoints = [
  "Complete dog-care solutions",
  "Trusted and verified breeders",
  "Premium quality products",
  "Professional grooming and training",
  "Friendly customer support",
];

export const howItWorks: { icon: IconName; title: string; text: string }[] = [
  { icon: "search", title: "Browse", text: "Explore dogs, food, accessories and services at your own pace." },
  { icon: "list", title: "Build your enquiry list", text: "Tap Add to Enquiry on products you like. The list is saved on your device." },
  { icon: "message", title: "Confirm on WhatsApp", text: "Send one message and we reply with availability, delivery and next steps. No online payment needed." },
];

export const testimonials: SampleTestimonial[] = [
  { id: "t1", name: "Sarah Wanjiku", rating: 5, quote: "Excellent service! My puppy is healthy and the products are top-notch.", avatar: "/images/testimonials/sarah.jpg" },
  { id: "t2", name: "David Muriithi", rating: 5, quote: "Professional grooming and very friendly staff. Highly recommended!", avatar: "/images/testimonials/david.jpg" },
  { id: "t3", name: "Amina Njeri", rating: 5, quote: "The training sessions have made a big difference. Thank you!", avatar: "/images/testimonials/amina.jpg" },
];

export const blogCategories = [
  { label: "Dog Nutrition", slug: "dog-nutrition" },
  { label: "Puppy Care", slug: "puppy-care" },
  { label: "Grooming Tips", slug: "dog-grooming" },
  { label: "Dog Training", slug: "dog-training" },
  { label: "Breed Information", slug: "dog-breeds" },
  { label: "Dog Health", slug: "general-dog-health" },
];

export const samplePosts: SamplePost[] = [
  { id: "b1", category: "Dog Nutrition", title: "What to feed your puppy in the first six months", excerpt: "A simple guide to choosing a puppy food and setting a feeding routine.", image: "/images/blog/puppy-feeding.jpg" },
  { id: "b2", category: "Dog Training", title: "Teaching a reliable recall, step by step", excerpt: "Short daily sessions that build a dog who comes when called.", image: "/images/blog/recall-training.jpg" },
  { id: "b3", category: "Dog Grooming", title: "Brushing basics for every coat type", excerpt: "How often to brush, which tools to use and how to keep it stress-free.", image: "/images/blog/brushing.jpg" },
];

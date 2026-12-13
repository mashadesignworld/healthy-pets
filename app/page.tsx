import { Hero } from "@/components/homepage/Hero";
import { TrustBar } from "@/components/homepage/TrustBar";
import { CategoryCards } from "@/components/homepage/CategoryCards";
import { FeaturedProducts } from "@/components/homepage/FeaturedProducts";
import { FeaturedDogs } from "@/components/homepage/FeaturedDogs";
import { HowItWorks } from "@/components/homepage/HowItWorks";
import { WhyChooseUs } from "@/components/homepage/WhyChooseUs";
import { Testimonials } from "@/components/homepage/Testimonials";
import { BlogTeasers } from "@/components/homepage/BlogTeasers";

/** Re-fetch products and dogs from the database at most once a minute. */
export const revalidate = 60;

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustBar />
      <CategoryCards />
      <FeaturedProducts />
      <FeaturedDogs />
      <HowItWorks />
      <WhyChooseUs />
      <Testimonials />
      <BlogTeasers />
    </>
  );
}

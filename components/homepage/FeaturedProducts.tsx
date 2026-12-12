import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { sampleProducts } from "@/lib/data/home";
import { Container } from "@/components/shared/Container";
import { Carousel } from "@/components/shared/Carousel";
import { buttonStyles } from "@/components/shared/buttonStyles";
import { ProductCard } from "@/components/products/ProductCard";

export function FeaturedProducts() {
  return (
    <section aria-labelledby="products-heading" className="bg-soft py-12 sm:py-16">
      <Container className="grid items-center gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10">
        <div>
          <p className="text-sm font-bold text-accent-700">Premium products</p>
          <h2 id="products-heading" className="mt-1 text-3xl font-extrabold leading-tight text-brand sm:text-4xl">
            Our Product Catalogue
          </h2>
          <p className="mt-3 max-w-sm text-lg text-ink/80">
            Raw food and treats for your pets, made in Kenya. Message us on WhatsApp for prices and availability.
          </p>
          <Link href="/shop" className={buttonStyles({ variant: "primary", size: "md", className: "mt-6" })}>
            Browse Catalogue
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="min-w-0 px-2 sm:px-4">
          <Carousel label="Featured products">
            {sampleProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </Carousel>
        </div>
      </Container>
    </section>
  );
}

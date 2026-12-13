import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getFeaturedProducts } from "@/lib/data/catalogue";
import { sampleProducts } from "@/lib/data/home";
import { sampleProductToCard } from "@/lib/data/mappers";
import { safe } from "@/lib/data/safe";
import { Container } from "@/components/shared/Container";
import { Carousel } from "@/components/shared/Carousel";
import { buttonStyles } from "@/components/shared/buttonStyles";
import { ProductCard } from "@/components/products/ProductCard";

export async function FeaturedProducts() {
  const result = await safe(() => getFeaturedProducts(8));
  // Live products when the database has them; the built-in range only while no database is connected.
  const products = result.ok ? result.data : result.error === "not-configured" ? sampleProducts.map(sampleProductToCard) : [];

  return (
    <section aria-labelledby="products-heading" className="bg-soft py-12 sm:py-16">
      <Container className="grid items-center gap-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10">
        <div>
          <p className="text-sm font-bold text-accent-700">Premium products</p>
          <h2 id="products-heading" className="mt-1 text-3xl font-extrabold leading-tight text-brand sm:text-4xl">Our Product Catalogue</h2>
          <p className="mt-3 max-w-sm text-lg text-ink/80">Raw food and treats for your pets, made in Kenya. Message us on WhatsApp for prices and availability.</p>
          <Link href="/shop" className={buttonStyles({ variant: "primary", size: "md", className: "mt-6" })}>
            Browse Catalogue
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="min-w-0 px-2 sm:px-4">
          {products.length > 0 ? (
            <Carousel label="Featured products" itemClassName="w-48 sm:w-52">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </Carousel>
          ) : (
            <p className="rounded-2xl bg-white p-8 text-center text-muted shadow-card">Products are being added. Check back soon, or message us on WhatsApp.</p>
          )}
        </div>
      </Container>
    </section>
  );
}

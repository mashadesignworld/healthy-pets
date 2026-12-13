import type { Metadata } from "next";
import Link from "next/link";
import { getBrands, getCategories, getProducts, PRODUCT_SORTS } from "@/lib/data/catalogue";
import { safe } from "@/lib/data/safe";
import { first, num, oneOf, pageNumber, type SearchParams } from "@/lib/utils/params";
import { messages } from "@/lib/whatsapp";
import { cn } from "@/lib/utils/cn";
import { Container } from "@/components/shared/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { Pagination } from "@/components/shared/Pagination";
import { EmptyState, ErrorState } from "@/components/shared/StateMessages";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { ProductGrid } from "@/components/products/ProductGrid";
import { ShopFilters } from "@/components/products/ShopFilters";

const FOOD_CATEGORIES = ["raw-food", "treats", "dog-food"];

export const metadata: Metadata = {
  title: "Dog Food",
  description: "Raw food, treats and dog food from Healthy Pets. Message us on WhatsApp for prices, availability and delivery.",
  alternates: { canonical: "/dog-food" },
};

export default async function DogFoodPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const category = oneOf(first(sp.category), FOOD_CATEGORIES);
  const values = { q: first(sp.q), brand: first(sp.brand), min: num(sp.min), max: num(sp.max), sort: oneOf(first(sp.sort), PRODUCT_SORTS) };

  const result = await safe(async () => {
    const [list, categories, brands] = await Promise.all([
      getProducts({ ...values, category, categoryGroup: FOOD_CATEGORIES, page: pageNumber(sp.page) }),
      getCategories(),
      getBrands(),
    ]);
    return { list, categories, brands };
  });

  return (
    <>
      <PageHeader title="Dog Food" intro="Raw food, treats and more for your dog. Store chilled or frozen as labelled." crumbs={[{ label: "Dog Food" }]} />
      <Container className="py-8 sm:py-10">
        {!result.ok ? (
          <ErrorState reason={result.error} />
        ) : (
          <>
            <nav aria-label="Food categories" className="mb-5 flex flex-wrap gap-2">
              <Link href="/dog-food" aria-current={!category ? "page" : undefined} className={cn("rounded-full border px-4 py-1.5 text-sm font-semibold", !category ? "border-brand bg-brand text-white" : "border-line bg-white text-brand hover:border-brand")}>
                All food
              </Link>
              {result.data.categories.filter((c) => FOOD_CATEGORIES.includes(c.slug)).map((c) => (
                <Link key={c.id} href={`/dog-food?category=${c.slug}`} aria-current={category === c.slug ? "page" : undefined} className={cn("rounded-full border px-4 py-1.5 text-sm font-semibold", category === c.slug ? "border-brand bg-brand text-white" : "border-line bg-white text-brand hover:border-brand")}>
                  {c.name}
                </Link>
              ))}
            </nav>

            <ShopFilters action="/dog-food" brands={result.data.brands} values={values} hiddenCategory={category} />
            <p className="mt-6 text-sm text-muted" aria-live="polite">{result.data.list.total} {result.data.list.total === 1 ? "product" : "products"}</p>

            <div className="mt-4">
              {result.data.list.items.length === 0 ? (
                <EmptyState title="Nothing matches yet">
                  <p>Try a different filter, or ask us what is available.</p>
                  <div className="mt-4 flex justify-center"><WhatsAppButton message={messages.general()}>Ask on WhatsApp</WhatsAppButton></div>
                </EmptyState>
              ) : (
                <ProductGrid products={result.data.list.items} />
              )}
            </div>
            <Pagination page={result.data.list.page} totalPages={result.data.list.totalPages} basePath="/dog-food" params={sp} />
          </>
        )}
      </Container>
    </>
  );
}

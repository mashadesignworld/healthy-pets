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

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const sp = await searchParams;
  const filtered = Object.keys(sp).length > 0;
  return {
    title: "Shop",
    description: "Browse our raw food, treats and pet care products. Message us on WhatsApp for prices, availability and delivery.",
    alternates: { canonical: "/shop" },
    robots: filtered ? { index: false, follow: true } : undefined,
  };
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const values = {
    q: first(sp.q), category: first(sp.category), brand: first(sp.brand),
    min: num(sp.min), max: num(sp.max), sort: oneOf(first(sp.sort), PRODUCT_SORTS),
  };
  const result = await safe(async () => {
    const [list, categories, brands] = await Promise.all([getProducts({ ...values, page: pageNumber(sp.page) }), getCategories(), getBrands()]);
    return { list, categories, brands };
  });

  return (
    <>
      <PageHeader title="Shop" intro="Raw food, treats and care products. Add what you like to your enquiry list, then confirm on WhatsApp." crumbs={[{ label: "Shop" }]} />
      <Container className="py-8 sm:py-10">
        {!result.ok ? (
          <ErrorState reason={result.error} />
        ) : (
          <>
            <nav aria-label="Categories" className="mb-5 flex flex-wrap gap-2">
              {[{ slug: "", name: "All products" }, ...result.data.categories.filter((c) => !c.parent_id)].map((c) => {
                const active = (values.category ?? "") === c.slug;
                return (
                  <Link
                    key={c.slug || "all"}
                    href={c.slug ? `/shop?category=${c.slug}` : "/shop"}
                    aria-current={active ? "page" : undefined}
                    className={cn("rounded-full border px-4 py-1.5 text-sm font-semibold", active ? "border-brand bg-brand text-white" : "border-line bg-white text-brand hover:border-brand")}
                  >
                    {c.name}
                  </Link>
                );
              })}
            </nav>

            <ShopFilters action="/shop" categories={result.data.categories} brands={result.data.brands} values={values} />

            <p className="mt-6 text-sm text-muted" aria-live="polite">
              {result.data.list.total} {result.data.list.total === 1 ? "product" : "products"}
            </p>

            <div className="mt-4">
              {result.data.list.items.length === 0 ? (
                <EmptyState title="No products match your search">
                  <p>Try removing a filter, or ask us on WhatsApp. We may be able to source it.</p>
                  <div className="mt-4 flex justify-center">
                    <WhatsAppButton message={messages.general()}>Ask on WhatsApp</WhatsAppButton>
                  </div>
                </EmptyState>
              ) : (
                <ProductGrid products={result.data.list.items} />
              )}
            </div>
            <Pagination page={result.data.list.page} totalPages={result.data.list.totalPages} basePath="/shop" params={sp} />
          </>
        )}
      </Container>
    </>
  );
}

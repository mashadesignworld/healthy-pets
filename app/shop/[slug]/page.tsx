import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteConfig } from "@/lib/config/site";
import { getProductBySlug, getRelatedProducts } from "@/lib/data/catalogue";
import { safe } from "@/lib/data/safe";
import { Container } from "@/components/shared/Container";
import { ImageGallery } from "@/components/shared/ImageGallery";
import { AppIcon } from "@/components/shared/AppIcon";
import { PageHeader } from "@/components/shared/PageHeader";
import { ErrorState } from "@/components/shared/StateMessages";
import { ProductActions } from "@/components/products/ProductActions";
import { ProductGrid } from "@/components/products/ProductGrid";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await safe(() => getProductBySlug(slug));
  if (!r.ok || !r.data) return { title: "Product not found" };
  const p = r.data;
  const description = p.short_description ?? `${p.name} from ${siteConfig.name}. Enquire on WhatsApp for price and availability.`;
  return {
    title: p.name,
    description,
    alternates: { canonical: `/shop/${p.slug}` },
    openGraph: { title: p.name, description, type: "website", images: p.gallery[0] ? [{ url: p.gallery[0].url }] : undefined },
  };
}

const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const result = await safe(async () => {
    const product = await getProductBySlug(slug);
    if (!product) return null;
    return { product, related: await getRelatedProducts(product) };
  });

  if (!result.ok) {
    return (
      <>
        <PageHeader title="Product" crumbs={[{ label: "Shop", href: "/shop" }]} />
        <Container className="py-10"><ErrorState reason={result.error} /></Container>
      </>
    );
  }
  if (!result.data) notFound();
  const { product, related } = result.data;

  const specs: [string, string][] = [
    ...(product.brand ? ([["Brand", product.brand]] as [string, string][]) : []),
    ...(product.sku ? ([["SKU", product.sku]] as [string, string][]) : []),
    ...(product.category ? ([["Category", product.category.name]] as [string, string][]) : []),
    ...(product.storage_instructions ? ([["Storage", product.storage_instructions]] as [string, string][]) : []),
    ...Object.entries(product.specifications ?? {}).map(([k, v]) => [k, String(v)] as [string, string]),
  ];

  const structured = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short_description ?? product.description ?? undefined,
    sku: product.sku ?? undefined,
    brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
    image: product.gallery.map((g) => new URL(g.url, siteConfig.url).toString()),
    offers: product.price_kes !== null
      ? { "@type": "Offer", priceCurrency: siteConfig.currency.code, price: product.price_kes, url: `${siteConfig.url}/shop/${product.slug}` }
      : undefined,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured) }} />
      <PageHeader
        title={product.name}
        crumbs={[{ label: "Shop", href: "/shop" }, ...(product.category ? [{ label: product.category.name, href: `/shop?category=${product.category.slug}` }] : []), { label: product.name }]}
      />
      <Container className="py-8 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <ImageGallery images={product.gallery} fit="contain" fallback={<AppIcon name="bone" />} />
          <div>
            {product.short_description && <p className="mb-4 text-lg text-ink/80">{product.short_description}</p>}
            <ProductActions slug={product.slug} name={product.name} price={product.price_kes} availability={product.availability} variants={product.variants} />
          </div>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-2">
          {product.description && (
            <section aria-labelledby="desc-h">
              <h2 id="desc-h" className="text-xl font-bold text-brand">About this product</h2>
              <p className="mt-3 whitespace-pre-line text-ink/90">{product.description}</p>
            </section>
          )}
          {specs.length > 0 && (
            <section aria-labelledby="spec-h">
              <h2 id="spec-h" className="text-xl font-bold text-brand">Details</h2>
              <dl className="mt-3 divide-y divide-line rounded-2xl border border-line">
                {specs.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[8rem_1fr] gap-3 px-4 py-3 text-sm">
                    <dt className="font-semibold text-brand">{k}</dt>
                    <dd className="text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs text-muted">Product information is provided by the seller and is not veterinary advice. Ask your vet if your pet has special dietary needs.</p>
            </section>
          )}
        </div>

        {related.length > 0 && (
          <section aria-labelledby="rel-h" className="mt-14">
            <h2 id="rel-h" className="mb-5 text-xl font-bold text-brand">You may also like</h2>
            <ProductGrid products={related} />
          </section>
        )}
      </Container>
    </>
  );
}

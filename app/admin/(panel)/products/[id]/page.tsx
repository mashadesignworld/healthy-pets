import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { getProductForEdit, isUuid, listCategories } from "@/lib/admin/queries";
import { deleteProductAction } from "@/lib/admin/actions/products";
import { BUCKETS } from "@/lib/supabase/storage";
import { first, type SearchParams } from "@/lib/utils/params";
import { Notice, PageTitle, subtleLink } from "@/components/admin/AdminUi";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ImageManager } from "@/components/admin/ImageManager";
import { ProductForm } from "@/components/admin/ProductForm";
import { VariantsManager } from "@/components/admin/VariantsManager";

export const metadata: Metadata = { title: "Edit product" };
type Props = { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> };

export default async function EditProductPage({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!isUuid(id)) notFound();
  const staff = await requireStaff();
  const [found, categories] = await Promise.all([getProductForEdit(staff.supabase, id), listCategories(staff.supabase)]);
  if (!found) notFound();
  const { product, images, variants } = found;

  return (
    <>
      <PageTitle
        title={product.name}
        subtitle={product.is_published ? "Published" : "Draft"}
        action={product.is_published ? <Link href={`/shop/${product.slug}`} target="_blank" className={subtleLink}><ExternalLink className="size-4" aria-hidden="true" />View on website</Link> : undefined}
      />
      {first(sp.created) && <Notice>Product created. Add photos below, then tick “Published” when you are ready to show it.</Notice>}
      <div className="space-y-8">
        <ProductForm product={product} categories={categories} />
        <ImageManager entity="product" entityId={product.id} bucket={BUCKETS.products} images={images} />
        <VariantsManager productId={product.id} variants={variants} />
        <section aria-labelledby="danger-h" className="rounded-2xl border border-red-200 bg-white p-5 sm:p-6">
          <h2 id="danger-h" className="font-heading text-lg font-bold text-red-800">Delete this product</h2>
          <p className="mb-4 mt-1 text-sm text-muted">This removes the product, its photos and options permanently. To hide it temporarily, untick “Published” instead.</p>
          <DeleteButton action={deleteProductAction.bind(null, product.id)} confirmText={`Delete ${product.name}, its photos and options? This cannot be undone.`} label="Delete product" />
        </section>
      </div>
    </>
  );
}

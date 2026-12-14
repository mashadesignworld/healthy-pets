import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { listCategories } from "@/lib/admin/queries";
import { PageTitle } from "@/components/admin/AdminUi";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata: Metadata = { title: "Add a product" };

export default async function NewProductPage() {
  const staff = await requireStaff();
  return (
    <>
      <PageTitle title="Add a product" subtitle="Fill in the details, then you can add photos and sizes." />
      <ProductForm categories={await listCategories(staff.supabase)} />
    </>
  );
}

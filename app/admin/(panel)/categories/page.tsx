import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { listProductCategoriesAdmin } from "@/lib/admin/queries-content";
import { PageTitle } from "@/components/admin/AdminUi";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const metadata: Metadata = { title: "Product categories" };
export default async function ProductCategoriesPage() {
  const staff = await requireStaff();
  const cats = await listProductCategoriesAdmin(staff.supabase);
  return (
    <>
      <PageTitle title="Product categories" subtitle="Group your products. Choose “Inside” to make a sub-category. Untick “Shown” to hide a category from the shop." />
      <CategoryManager kind="product" categories={cats.map((c) => ({ id: c.id, name: c.name, slug: c.slug, description: c.description, sort_order: c.sort_order, parent_id: c.parent_id, is_active: c.is_active, count: c.productCount }))} />
    </>
  );
}

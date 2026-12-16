import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth/session";
import { listBlogCategoriesAdmin } from "@/lib/admin/queries-content";
import { PageTitle, subtleLink } from "@/components/admin/AdminUi";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const metadata: Metadata = { title: "Blog categories" };
export default async function BlogCategoriesPage() {
  const staff = await requireStaff();
  const cats = await listBlogCategoriesAdmin(staff.supabase);
  return (
    <>
      <PageTitle title="Blog categories" subtitle="Used to group articles and for the filter buttons on the Blog page." action={<Link href="/admin/blog" className={subtleLink}>Back to articles</Link>} />
      <CategoryManager kind="blog" categories={cats.map((c) => ({ id: c.id, name: c.name, slug: c.slug, description: c.description, sort_order: c.sort_order, count: c.postCount }))} />
    </>
  );
}

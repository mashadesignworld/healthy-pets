import Link from "next/link";
import { Plus } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { getDashboardStats } from "@/lib/admin/queries";
import { Card, Notice, PageTitle, primaryLink } from "@/components/admin/AdminUi";
import { first, type SearchParams } from "@/lib/utils/params";

export default async function DashboardPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const staff = await requireStaff();
  const s = await getDashboardStats(staff.supabase);

  return (
    <>
      <PageTitle
        title={`Hello${staff.fullName ? `, ${staff.fullName.split(" ")[0]}` : ""}`}
        subtitle="Here is what is on your website."
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/dogs/new" className={primaryLink}><Plus className="size-4" aria-hidden="true" />Add a dog</Link>
            <Link href="/admin/products/new" className={primaryLink}><Plus className="size-4" aria-hidden="true" />Add a product</Link>
          </div>
        }
      />
      {first(sp.denied) && <Notice tone="amber">That area is for administrators only.</Notice>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card href="/admin/dogs" label="Dog listings" value={s.dogs} hint={`${s.draftDogs} draft`} />
        <Card href="/admin/dogs?status=published" label="Available dogs" value={s.availableDogs} hint="Published and available" />
        <Card href="/admin/products" label="Products" value={s.products} hint={`${s.draftProducts} draft`} />
        <Card href="/admin/products" label="Product categories" value={s.categories} />
        <Card href="/admin" label="Grooming services" value={s.grooming} hint="Managed in the next update" />
        <Card href="/admin" label="Training programmes" value={s.training} hint="Managed in the next update" />
        <Card href="/admin" label="Blog articles" value={s.posts} hint="Managed in the next update" />
        <Card href="/admin" label="New contact messages" value={s.newEnquiries} hint="Inbox arrives in the next update" tone={s.newEnquiries > 0 ? "alert" : undefined} />
      </div>
    </>
  );
}

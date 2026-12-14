import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/session";
import { getBreederForEdit, isUuid } from "@/lib/admin/queries";
import { deleteBreederAction } from "@/lib/admin/actions/breeders";
import { first, type SearchParams } from "@/lib/utils/params";
import { Notice, PageTitle } from "@/components/admin/AdminUi";
import { BreederForm } from "@/components/admin/BreederForm";
import { DeleteButton } from "@/components/admin/DeleteButton";

export const metadata: Metadata = { title: "Edit breeder" };
type Props = { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> };

export default async function EditBreederPage({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!isUuid(id)) notFound();
  const staff = await requireStaff();
  const found = await getBreederForEdit(staff.supabase, id);
  if (!found) notFound();
  return (
    <>
      <PageTitle title={found.breeder.name} subtitle={found.breeder.is_verified ? "Verified breeder" : "Not verified"} />
      {first(sp.created) && <Notice>Breeder created. You can now choose them when adding a dog.</Notice>}
      <div className="space-y-8">
        <BreederForm breeder={found.breeder} contact={found.contact} isAdmin={staff.role === "admin"} />
        <section aria-labelledby="danger-h" className="rounded-2xl border border-red-200 bg-white p-5 sm:p-6">
          <h2 id="danger-h" className="font-heading text-lg font-bold text-red-800">Delete this breeder</h2>
          <p className="mb-4 mt-1 text-sm text-muted">Their dogs stay on the website but will no longer show a breeder. To hide the breeder only, untick “Active”.</p>
          <DeleteButton action={deleteBreederAction.bind(null, found.breeder.id)} confirmText={`Delete ${found.breeder.name}? Their dogs will be kept without a breeder.`} label="Delete breeder" />
        </section>
      </div>
    </>
  );
}

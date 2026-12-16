import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/session";
import { isUuid } from "@/lib/admin/queries";
import { getGroomingForEdit } from "@/lib/admin/queries-content";
import { deleteGroomingAction } from "@/lib/admin/actions/services";
import { BUCKETS } from "@/lib/supabase/storage";
import { first, type SearchParams } from "@/lib/utils/params";
import { Notice, PageTitle } from "@/components/admin/AdminUi";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { GroomingForm } from "@/components/admin/GroomingForm";
import { SingleImageField } from "@/components/admin/SingleImageField";

export const metadata: Metadata = { title: "Edit grooming service" };
type Props = { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> };

export default async function EditGroomingPage({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!isUuid(id)) notFound();
  const staff = await requireStaff();
  const found = await getGroomingForEdit(staff.supabase, id);
  if (!found) notFound();
  const { service, imageUrl } = found;
  return (
    <>
      <PageTitle title={service.name} subtitle={service.is_published ? "Published" : "Draft"} />
      {first(sp.created) && <Notice>Service created. Add a photo below, then tick “Published” when it is ready.</Notice>}
      <div className="space-y-8">
        <GroomingForm service={service} />
        <SingleImageField kind="grooming" id={service.id} bucket={BUCKETS.site} imageUrl={imageUrl} label="Photo" hint="Optional. Shown on the service card." />
        <section aria-labelledby="danger-h" className="rounded-2xl border border-red-200 bg-white p-5 sm:p-6">
          <h2 id="danger-h" className="font-heading text-lg font-bold text-red-800">Delete this service</h2>
          <p className="mb-4 mt-1 text-sm text-muted">To hide it temporarily, untick “Published” instead.</p>
          <DeleteButton action={deleteGroomingAction.bind(null, service.id)} confirmText={`Delete ${service.name}? This cannot be undone.`} label="Delete service" />
        </section>
      </div>
    </>
  );
}

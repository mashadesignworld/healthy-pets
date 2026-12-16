import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/session";
import { isUuid } from "@/lib/admin/queries";
import { getTrainerForEdit } from "@/lib/admin/queries-content";
import { deleteTrainerAction } from "@/lib/admin/actions/services";
import { BUCKETS } from "@/lib/supabase/storage";
import { first, type SearchParams } from "@/lib/utils/params";
import { Notice, PageTitle } from "@/components/admin/AdminUi";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { SingleImageField } from "@/components/admin/SingleImageField";
import { TrainerForm } from "@/components/admin/TrainerForm";

export const metadata: Metadata = { title: "Edit team member" };
type Props = { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> };

export default async function EditTrainerPage({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!isUuid(id)) notFound();
  const staff = await requireStaff();
  const found = await getTrainerForEdit(staff.supabase, id);
  if (!found) notFound();
  return (
    <>
      <PageTitle title={found.trainer.name} subtitle={found.trainer.role_title ?? undefined} />
      {first(sp.created) && <Notice>Added. You can now upload a photo below.</Notice>}
      <div className="space-y-8">
        <TrainerForm trainer={found.trainer} />
        <SingleImageField kind="trainer" id={found.trainer.id} bucket={BUCKETS.team} imageUrl={found.photoUrl} label="Photo" hint="A portrait works best." shape="portrait" />
        <section aria-labelledby="danger-h" className="rounded-2xl border border-red-200 bg-white p-5 sm:p-6">
          <h2 id="danger-h" className="font-heading text-lg font-bold text-red-800">Remove this person</h2>
          <p className="mb-4 mt-1 text-sm text-muted">Programmes they teach stay, without a trainer. To hide them, untick “Show on the website”.</p>
          <DeleteButton action={deleteTrainerAction.bind(null, found.trainer.id)} confirmText={`Remove ${found.trainer.name}?`} label="Remove person" />
        </section>
      </div>
    </>
  );
}

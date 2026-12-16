import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/session";
import { isUuid } from "@/lib/admin/queries";
import { getProgrammeForEdit, listTrainerOptions } from "@/lib/admin/queries-content";
import { deleteProgrammeAction } from "@/lib/admin/actions/services";
import { BUCKETS } from "@/lib/supabase/storage";
import { first, type SearchParams } from "@/lib/utils/params";
import { Notice, PageTitle } from "@/components/admin/AdminUi";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { ProgrammeForm } from "@/components/admin/ProgrammeForm";
import { SingleImageField } from "@/components/admin/SingleImageField";

export const metadata: Metadata = { title: "Edit training programme" };
type Props = { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> };

export default async function EditProgrammePage({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!isUuid(id)) notFound();
  const staff = await requireStaff();
  const [found, trainers] = await Promise.all([getProgrammeForEdit(staff.supabase, id), listTrainerOptions(staff.supabase)]);
  if (!found) notFound();
  const { programme, imageUrl } = found;
  return (
    <>
      <PageTitle title={programme.name} subtitle={programme.is_published ? "Published" : "Draft"} />
      {first(sp.created) && <Notice>Programme created. Add a photo below, then tick “Published” when it is ready.</Notice>}
      <div className="space-y-8">
        <ProgrammeForm programme={programme} trainers={trainers} />
        <SingleImageField kind="programme" id={programme.id} bucket={BUCKETS.site} imageUrl={imageUrl} label="Photo" hint="Optional. Shown on the programme card." />
        <section aria-labelledby="danger-h" className="rounded-2xl border border-red-200 bg-white p-5 sm:p-6">
          <h2 id="danger-h" className="font-heading text-lg font-bold text-red-800">Delete this programme</h2>
          <p className="mb-4 mt-1 text-sm text-muted">To hide it temporarily, untick “Published” instead.</p>
          <DeleteButton action={deleteProgrammeAction.bind(null, programme.id)} confirmText={`Delete ${programme.name}? This cannot be undone.`} label="Delete programme" />
        </section>
      </div>
    </>
  );
}

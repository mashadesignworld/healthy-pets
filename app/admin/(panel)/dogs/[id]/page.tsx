import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireStaff } from "@/lib/auth/session";
import { getDogForEdit, isUuid, listBreederOptions } from "@/lib/admin/queries";
import { deleteDogAction } from "@/lib/admin/actions/dogs";
import { BUCKETS } from "@/lib/supabase/storage";
import { first, type SearchParams } from "@/lib/utils/params";
import { Notice, PageTitle, subtleLink } from "@/components/admin/AdminUi";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { DogForm } from "@/components/admin/DogForm";
import { ImageManager } from "@/components/admin/ImageManager";

export const metadata: Metadata = { title: "Edit dog" };
type Props = { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> };

export default async function EditDogPage({ params, searchParams }: Props) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  if (!isUuid(id)) notFound();
  const staff = await requireStaff();
  const [found, breeders] = await Promise.all([getDogForEdit(staff.supabase, id), listBreederOptions(staff.supabase)]);
  if (!found) notFound();
  const { dog, images } = found;

  return (
    <>
      <PageTitle
        title={dog.name}
        subtitle={`${dog.breed} · ${dog.is_published ? "Published" : "Draft"}`}
        action={dog.is_published ? <Link href={`/dogs/${dog.slug}`} target="_blank" className={subtleLink}><ExternalLink className="size-4" aria-hidden="true" />View on website</Link> : undefined}
      />
      {first(sp.created) && <Notice>Dog created. Add photos below, then tick “Published” when you are ready to show it.</Notice>}
      <div className="space-y-8">
        <DogForm dog={dog} breeders={breeders} />
        <ImageManager entity="dog" entityId={dog.id} bucket={BUCKETS.dogs} images={images} />
        <section aria-labelledby="danger-h" className="rounded-2xl border border-red-200 bg-white p-5 sm:p-6">
          <h2 id="danger-h" className="font-heading text-lg font-bold text-red-800">Delete this dog</h2>
          <p className="mb-4 mt-1 text-sm text-muted">This removes the listing and all its photos permanently. To hide it temporarily, untick “Published” instead.</p>
          <DeleteButton action={deleteDogAction.bind(null, dog.id)} confirmText={`Delete ${dog.name} and all its photos? This cannot be undone.`} label="Delete dog" />
        </section>
      </div>
    </>
  );
}

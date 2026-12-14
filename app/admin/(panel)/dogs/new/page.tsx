import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { listBreederOptions } from "@/lib/admin/queries";
import { PageTitle } from "@/components/admin/AdminUi";
import { DogForm } from "@/components/admin/DogForm";

export const metadata: Metadata = { title: "Add a dog" };

export default async function NewDogPage() {
  const staff = await requireStaff();
  const breeders = await listBreederOptions(staff.supabase);
  return (
    <>
      <PageTitle title="Add a dog" subtitle="Fill in the details, then you can add photos." />
      <DogForm breeders={breeders} />
    </>
  );
}

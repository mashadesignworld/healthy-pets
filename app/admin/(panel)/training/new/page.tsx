import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { listTrainerOptions } from "@/lib/admin/queries-content";
import { PageTitle } from "@/components/admin/AdminUi";
import { ProgrammeForm } from "@/components/admin/ProgrammeForm";

export const metadata: Metadata = { title: "Add a training programme" };
export default async function NewProgrammePage() {
  const staff = await requireStaff();
  return (<><PageTitle title="Add a training programme" subtitle="Save it, then you can add a photo." /><ProgrammeForm trainers={await listTrainerOptions(staff.supabase)} /></>);
}

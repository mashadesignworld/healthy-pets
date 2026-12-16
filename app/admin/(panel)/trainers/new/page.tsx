import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { PageTitle } from "@/components/admin/AdminUi";
import { TrainerForm } from "@/components/admin/TrainerForm";

export const metadata: Metadata = { title: "Add a team member" };
export default async function NewTrainerPage() {
  await requireStaff();
  return (<><PageTitle title="Add a team member" subtitle="Save them, then you can add a photo." /><TrainerForm /></>);
}

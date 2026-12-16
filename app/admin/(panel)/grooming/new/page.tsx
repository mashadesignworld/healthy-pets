import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { PageTitle } from "@/components/admin/AdminUi";
import { GroomingForm } from "@/components/admin/GroomingForm";

export const metadata: Metadata = { title: "Add a grooming service" };
export default async function NewGroomingPage() {
  await requireStaff();
  return (<><PageTitle title="Add a grooming service" subtitle="Save it, then you can add a photo." /><GroomingForm /></>);
}

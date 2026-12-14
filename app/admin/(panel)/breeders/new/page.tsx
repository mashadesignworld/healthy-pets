import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { PageTitle } from "@/components/admin/AdminUi";
import { BreederForm } from "@/components/admin/BreederForm";

export const metadata: Metadata = { title: "Add a breeder" };

export default async function NewBreederPage() {
  const staff = await requireStaff();
  return (<><PageTitle title="Add a breeder" /><BreederForm isAdmin={staff.role === "admin"} /></>);
}

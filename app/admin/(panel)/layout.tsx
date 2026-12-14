import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin" }, robots: { index: false, follow: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();       // every admin page is protected here, on the server
  return <AdminShell staff={staff}>{children}</AdminShell>;
}

import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "Admin Login" };

export default function Page() {
  return <ComingSoon title="Admin Login" description="Sign in to manage the catalogue." phase="Phase 4" />;
}

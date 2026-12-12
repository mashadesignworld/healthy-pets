import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "Terms of Service" };

export default function Page() {
  return <ComingSoon title="Terms of Service" description="The terms for using this website." phase="Phase 3" />;
}

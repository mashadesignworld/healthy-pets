import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "Grooming" };

export default function Page() {
  return <ComingSoon title="Grooming" description="Professional grooming packages for your dog." phase="Phase 3" />;
}

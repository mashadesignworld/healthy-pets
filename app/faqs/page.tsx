import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "FAQs" };

export default function Page() {
  return <ComingSoon title="FAQs" description="Answers to common questions." phase="Phase 3" />;
}

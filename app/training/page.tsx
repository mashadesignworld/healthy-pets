import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "Training" };

export default function Page() {
  return <ComingSoon title="Training" description="Training programmes from puppy basics to advanced obedience." phase="Phase 3" />;
}

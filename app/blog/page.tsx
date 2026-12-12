import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "Blog" };

export default function Page() {
  return <ComingSoon title="Blog" description="Nutrition, puppy care, grooming and training advice." phase="Phase 3" />;
}

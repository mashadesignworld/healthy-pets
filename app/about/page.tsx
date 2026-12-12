import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "About Us" };

export default function Page() {
  return <ComingSoon title="About Us" description="Our story, mission and approach to responsible dog care." phase="Phase 3" />;
}

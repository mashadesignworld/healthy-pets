import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function Page() {
  return <ComingSoon title="Privacy Policy" description="How we handle your information." phase="Phase 3" />;
}

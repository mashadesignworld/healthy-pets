import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "Dog Food" };

export default function Page() {
  return <ComingSoon title="Dog Food" description="Dry, wet, puppy, senior and special diet food." phase="Phase 3" />;
}

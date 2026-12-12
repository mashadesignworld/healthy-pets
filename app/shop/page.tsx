import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "Shop" };

export default function Page() {
  return <ComingSoon title="Shop" description="Dog food, accessories, grooming and care products." phase="Phase 3" />;
}

import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "Delivery Info" };

export default function Page() {
  return <ComingSoon title="Delivery Info" description="How delivery and collection work." phase="Phase 3" />;
}

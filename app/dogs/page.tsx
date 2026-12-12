import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "Dogs" };

export default function Page() {
  return <ComingSoon title="Dogs" description="Browse available dogs and discover breeds." phase="Phase 3" />;
}

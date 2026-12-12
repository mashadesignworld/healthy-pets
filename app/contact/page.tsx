import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "Contact" };

export default function Page() {
  return <ComingSoon title="Contact" description="Get in touch with our team." phase="Phase 3" />;
}

import type { Metadata } from "next";
import { ComingSoon } from "@/components/shared/ComingSoon";

export const metadata: Metadata = { title: "Enquiry List" };

export default function Page() {
  return <ComingSoon title="Enquiry List" description="Review the items you want to ask about and send them on WhatsApp." phase="Phase 3" />;
}

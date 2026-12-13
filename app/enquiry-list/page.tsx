import type { Metadata } from "next";
import { Container } from "@/components/shared/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { EnquiryListView } from "@/components/enquiry/EnquiryListView";

export const metadata: Metadata = { title: "Enquiry List", robots: { index: false } };

export default function EnquiryListPage() {
  return (
    <>
      <PageHeader title="Your enquiry list" intro="Review what you are interested in, then send it to us on WhatsApp." crumbs={[{ label: "Enquiry list" }]} />
      <Container className="py-8 sm:py-10"><EnquiryListView /></Container>
    </>
  );
}

import type { Metadata } from "next";
import { generalFaqs } from "@/lib/content/faqs";
import { messages } from "@/lib/whatsapp";
import { Container } from "@/components/shared/Container";
import { CtaBand } from "@/components/shared/CtaBand";
import { FaqList } from "@/components/shared/FaqList";
import { JsonLd, faqJsonLd } from "@/components/shared/JsonLd";
import { PageHeader } from "@/components/shared/PageHeader";

export const metadata: Metadata = { title: "FAQs", description: "Answers about ordering, prices, dogs, delivery and our services.", alternates: { canonical: "/faqs" } };

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqJsonLd(generalFaqs)} />
      <PageHeader title="Frequently asked questions" crumbs={[{ label: "FAQs" }]} />
      <Container className="max-w-3xl py-10 sm:py-14"><FaqList faqs={generalFaqs} /></Container>
      <CtaBand title="Still have a question?" text="Message us on WhatsApp and we will help." message={messages.general()} />
    </>
  );
}

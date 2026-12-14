import type { Metadata } from "next";
import Link from "next/link";
import { getSiteSettings } from "@/lib/data/settings";
import { messages } from "@/lib/whatsapp";
import { Container } from "@/components/shared/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";

export const revalidate = 60;
export const metadata: Metadata = { title: "Delivery Info", description: "How ordering, delivery and collection work.", alternates: { canonical: "/delivery" } };

export default async function DeliveryPage() {
  const s = await getSiteSettings();
  return (
    <>
      <PageHeader title="Delivery information" crumbs={[{ label: "Delivery Info" }]} />
      <Container className="max-w-3xl space-y-8 py-10 sm:py-14 text-ink/90">
        <section>
          <h2 className="text-xl font-bold text-brand">How ordering works</h2>
          <p className="mt-2">This site is a catalogue. You choose what you are interested in and send us an enquiry on WhatsApp. We then confirm availability and price with you. There is no online checkout or payment.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-brand">Delivery and collection</h2>
          <p className="mt-2">We arrange delivery or collection with you on WhatsApp. Whether we can deliver, how long it takes and what it costs depend on where you are and what you are ordering, so we agree these details with you before anything is finalised.</p>
          <p className="mt-3">To collect, visit us at <strong>{s.address}</strong>. Message us first so we can confirm your order is ready.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-brand">Looking after raw food and treats</h2>
          <p className="mt-2">Our packs are labelled “Store chilled or frozen”. Please keep them cold and follow the instructions on each pack. Our products are for animal consumption only.</p>
        </section>
        <section>
          <h2 className="text-xl font-bold text-brand">Dogs</h2>
          <p className="mt-2">For dogs, we discuss the details and the purchase process with you on WhatsApp. See our <Link href="/faqs" className="font-semibold text-accent-700 underline">FAQs</Link> for more.</p>
        </section>
        <WhatsAppButton message={messages.general()} size="lg">Ask about delivery on WhatsApp</WhatsAppButton>
      </Container>
    </>
  );
}

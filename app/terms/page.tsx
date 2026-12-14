import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import { LegalPage } from "@/components/shared/LegalPage";

export const metadata: Metadata = { title: "Terms of Service", description: `The terms for using the ${siteConfig.name} website and enquiring about our products, dogs and services.`, alternates: { canonical: "/terms" } };

// Template text. Have it reviewed against your legal obligations before relying on it.
export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" crumb="Terms of Service" updated="13 December 2026">
      <section>
        <h2>About this website</h2>
        <p>This website is run by {siteConfig.name}. It is a catalogue of our products, dogs and services. It is not an online shop: you cannot buy or pay on this website. By using it you agree to these terms.</p>
      </section>
      <section>
        <h2>Enquiries and orders</h2>
        <ul>
          <li>Tapping a WhatsApp button or sending an enquiry list is a request for information, not an order.</li>
          <li>A sale, booking or reservation only exists once we have confirmed it with you directly, including the price and any delivery arrangements.</li>
          <li>Prices, availability and product details on the website may change and may not always be up to date. We confirm them when you enquire.</li>
        </ul>
      </section>
      <section>
        <h2>Products</h2>
        <p>Our food and treats are for animal consumption only and should be stored as labelled. Product information is provided in good faith and is not veterinary advice. Speak to a vet if your pet has health or dietary concerns.</p>
      </section>
      <section>
        <h2>Dogs</h2>
        <ul>
          <li>We show vaccination and health-check information only when we hold documentation for it.</li>
          <li>Photos and descriptions are a guide. Please ask us about a dog before you decide.</li>
          <li>The terms of any sale or adoption are agreed directly with you and the breeder or seller.</li>
        </ul>
      </section>
      <section>
        <h2>Grooming and training</h2>
        <p>Services are booked and priced through WhatsApp. We will tell you about dates, prices and any conditions before you commit.</p>
      </section>
      <section>
        <h2>Using the website</h2>
        <p>Please use the website lawfully and do not try to disrupt it or access areas meant for staff. Content on this website, including text, images and logos, belongs to {siteConfig.name} or its owners, and may not be copied without permission.</p>
      </section>
      <section>
        <h2>Our responsibility</h2>
        <p>We take care to keep the website accurate and available, but we cannot promise it will always be error-free or uninterrupted. To the extent the law allows, we are not liable for losses arising from your use of the website. Nothing in these terms limits rights you have under Kenyan consumer law.</p>
      </section>
      <section>
        <h2>Privacy</h2>
        <p>How we handle your information is explained in our <Link href="/privacy" className="font-semibold text-accent-700 underline">Privacy Policy</Link>.</p>
      </section>
      <section>
        <h2>Governing law and changes</h2>
        <p>These terms are governed by the laws of Kenya. We may update them from time to time, and the date at the top shows the latest version.</p>
      </section>
    </LegalPage>
  );
}

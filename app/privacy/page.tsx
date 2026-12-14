import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import { getSiteSettings } from "@/lib/data/settings";
import { LegalPage } from "@/components/shared/LegalPage";

export const revalidate = 60;
export const metadata: Metadata = { title: "Privacy Policy", description: `How ${siteConfig.name} collects, uses and protects your personal information.`, alternates: { canonical: "/privacy" } };

// Template text describing what this website actually does. Have it reviewed against your legal obligations (for example the Kenya Data Protection Act, 2019) before relying on it.
export default async function PrivacyPage() {
  const s = await getSiteSettings();
  return (
    <LegalPage title="Privacy Policy" crumb="Privacy Policy" updated="13 December 2026">
      <section>
        <h2>Who we are</h2>
        <p>{siteConfig.name} operates this website. You can reach us at {s.address}, on {s.phone}{s.email ? ` or at ${s.email}` : ""}, or through our <Link href="/contact" className="font-semibold text-accent-700 underline">contact page</Link>.</p>
      </section>
      <section>
        <h2>What information we collect</h2>
        <ul>
          <li><strong>Contact form:</strong> your name, email address, phone number (optional), subject (optional) and message.</li>
          <li><strong>Newsletter:</strong> your email address.</li>
          <li><strong>WhatsApp enquiries:</strong> when you tap a WhatsApp button, WhatsApp opens with a ready-made message. Whatever you then send is handled in WhatsApp, under WhatsApp’s own terms and privacy policy.</li>
          <li><strong>Your enquiry list:</strong> the items you add are saved only in your own browser on your device. They are not sent to us unless you choose to send them on WhatsApp.</li>
          <li><strong>Technical data:</strong> like most websites, our hosting providers may record basic technical information such as IP address and pages requested, for security and reliability.</li>
        </ul>
      </section>
      <section>
        <h2>How we use it</h2>
        <ul>
          <li>To reply to your messages and enquiries.</li>
          <li>To send newsletter emails, if you subscribed. You can ask us to stop at any time.</li>
          <li>To keep the website secure and working properly.</li>
        </ul>
        <p className="mt-2">We do not sell your personal information.</p>
      </section>
      <section>
        <h2>Cookies and tracking</h2>
        <p>This website does not currently use advertising or analytics cookies. Staff who sign in to manage the website use a sign-in session, which is needed for the login to work.</p>
      </section>
      <section>
        <h2>Who we share it with</h2>
        <p>We use service providers to run the website, including our hosting provider and our database provider (Supabase), which store the information you send through the forms. They process it only to provide those services. We may also share information if the law requires it.</p>
      </section>
      <section>
        <h2>How long we keep it</h2>
        <p>We keep enquiries for as long as we need them to respond to you and to keep reasonable business records, then delete them.</p>
      </section>
      <section>
        <h2>Your rights</h2>
        <p>You can ask us what personal information we hold about you, ask us to correct or delete it, and object to how we use it. Contact us using the details above. If you are not satisfied with our response, you can complain to the Office of the Data Protection Commissioner in Kenya.</p>
      </section>
      <section>
        <h2>Changes to this policy</h2>
        <p>We may update this policy from time to time. The date at the top shows when it was last changed.</p>
      </section>
    </LegalPage>
  );
}

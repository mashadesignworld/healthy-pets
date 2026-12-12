import { Check, PawPrint } from "lucide-react";
import { siteConfig } from "@/lib/config/site";
import { whyChoosePoints } from "@/lib/data/home";
import { messages } from "@/lib/whatsapp";
import { Photo } from "@/components/shared/Photo";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";

export function WhyChooseUs() {
  return (
    <section aria-labelledby="why-heading" className="grid overflow-hidden bg-soft lg:grid-cols-[5fr_7fr]">
      <Photo
        src="/images/why-choose.jpg"
        alt="A happy dog resting on grass"
        sizes="(min-width: 1024px) 42vw, 100vw"
        className="min-h-60 lg:min-h-[300px]"
        fallback={<PawPrint />}
      />
      <div className="grid gap-8 px-6 py-10 sm:px-10 md:grid-cols-[1.1fr_1px_1fr] md:items-center lg:px-12">
        <div>
          <h2 id="why-heading" className="text-2xl font-extrabold text-brand sm:text-3xl">
            Why Choose {siteConfig.name}?
          </h2>
          <ul className="mt-5 space-y-3">
            {whyChoosePoints.map((point) => (
              <li key={point} className="flex items-center gap-3 text-ink">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent-700">
                  <Check className="size-4 text-white" strokeWidth={3} aria-hidden="true" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>
        <div aria-hidden="true" className="hidden h-full min-h-32 bg-brand/20 md:block" />
        <div className="text-center">
          <PawPrint className="mx-auto size-10 fill-brand text-brand" aria-hidden="true" />
          <p className="mt-2 font-script text-4xl font-bold leading-[1.05] text-brand">Because your dog deserves the best!</p>
          <WhatsAppButton message={messages.general()} variant="primary" size="lg" className="mt-5">
            Get in Touch on WhatsApp
          </WhatsAppButton>
        </div>
      </div>
    </section>
  );
}

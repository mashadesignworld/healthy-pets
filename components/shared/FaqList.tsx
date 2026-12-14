import { ChevronDown } from "lucide-react";

export type Faq = { q: string; a: string };

/** Accordion built on <details>: works without JavaScript and is keyboard accessible. */
export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-white">
      {faqs.map((f) => (
        <details key={f.q} className="group p-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-brand [&::-webkit-details-marker]:hidden">
            {f.q}
            <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <p className="mt-3 text-ink/85">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

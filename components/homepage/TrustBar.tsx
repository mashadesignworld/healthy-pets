import { trustItems } from "@/lib/data/home";
import { AppIcon } from "@/components/shared/AppIcon";
import { Container } from "@/components/shared/Container";

export function TrustBar() {
  return (
    <section aria-label="Why customers trust us" className="relative z-10 -mt-8">
      <Container>
        <ul className="grid grid-cols-2 gap-y-5 rounded-2xl bg-white px-4 py-5 shadow-lift sm:grid-cols-3 lg:grid-cols-5 lg:gap-y-0 lg:divide-x lg:divide-line">
          {trustItems.map((item, i) => (
            <li
              key={item.lines.join(" ")}
              className={`flex items-center gap-3 lg:justify-center lg:px-3 ${i === trustItems.length - 1 ? "col-span-2 sm:col-span-1" : ""}`}
            >
              <AppIcon name={item.icon} className="size-9 shrink-0 text-brand" strokeWidth={1.6} />
              <span className="text-sm font-semibold leading-snug text-brand">
                {item.lines[0]}
                <br />
                {item.lines[1]}
              </span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

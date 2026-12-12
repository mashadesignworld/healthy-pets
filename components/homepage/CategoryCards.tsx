import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categories } from "@/lib/data/home";
import { AppIcon } from "@/components/shared/AppIcon";
import { Container } from "@/components/shared/Container";
import { Photo } from "@/components/shared/Photo";

export function CategoryCards() {
  return (
    <section aria-labelledby="categories-heading" className="py-12 sm:py-16">
      <Container>
        <h2 id="categories-heading" className="sr-only">
          What we offer
        </h2>
        <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5 [&::-webkit-scrollbar]:hidden">
          {categories.map((c) => (
            <li key={c.title} className="w-[68%] shrink-0 snap-start sm:w-auto">
              <Link
                href={c.href}
                className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white text-center shadow-card transition-shadow hover:shadow-lift"
              >
                <Photo
                  src={c.image}
                  alt=""
                  sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 70vw"
                  className="aspect-[4/3]"
                  fallback={<AppIcon name={c.icon} />}
                />
                <span className="flex flex-1 flex-col items-center px-3 pb-4 pt-4">
                  <span className="flex items-center gap-2 font-heading text-lg font-bold text-brand">
                    <AppIcon name={c.icon} className="size-5 text-accent" />
                    {c.title}
                  </span>
                  <span className="mt-1 text-sm text-muted">{c.description}</span>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-brand">
                    {c.cta}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

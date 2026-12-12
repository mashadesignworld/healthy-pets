import { Star } from "lucide-react";
import { testimonials } from "@/lib/data/home";
import { Container } from "@/components/shared/Container";
import { Carousel } from "@/components/shared/Carousel";
import { Photo } from "@/components/shared/Photo";

function initials(name: string) {
  return name.split(" ").map((n) => n[0]).slice(0, 2).join("");
}

export function Testimonials() {
  return (
    <section aria-labelledby="reviews-heading" className="py-12 sm:py-16">
      <Container>
        <div className="flex items-center gap-4">
          <span aria-hidden="true" className="h-px flex-1 bg-accent/60" />
          <h2 id="reviews-heading" className="text-center text-2xl font-bold text-brand sm:text-3xl">
            What Our Customers Say
          </h2>
          <span aria-hidden="true" className="h-px flex-1 bg-accent/60" />
        </div>
        <p className="mt-2 text-center text-sm text-muted">Demonstration reviews, shown until real customer testimonials are added.</p>

        <div className="mt-8 px-1 sm:px-4">
          <Carousel label="Customer testimonials" itemClassName="w-[85%] sm:w-[calc((100%-2rem)/3)]">
            {testimonials.map((t) => (
              <figure key={t.id} className="flex h-full gap-4 rounded-2xl bg-soft p-5 shadow-card">
                <div className="relative size-14 shrink-0">
                  <span aria-hidden="true" className="absolute inset-0 grid place-items-center rounded-full bg-brand font-heading text-lg font-bold text-white">
                    {initials(t.name)}
                  </span>
                  <Photo src={t.avatar} alt="" sizes="56px" className="absolute inset-0 rounded-full" />
                </div>
                <div>
                  <div className="flex gap-0.5" role="img" aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`size-4 ${i < t.rating ? "fill-amber-400 text-amber-400" : "text-line"}`} aria-hidden="true" />
                    ))}
                  </div>
                  <blockquote className="mt-2 text-sm text-ink">“{t.quote}”</blockquote>
                  <figcaption className="mt-2 text-sm font-bold text-brand">{t.name}</figcaption>
                </div>
              </figure>
            ))}
          </Carousel>
        </div>
      </Container>
    </section>
  );
}

import Link from "next/link";
import { ArrowRight, PawPrint, ShoppingBag } from "lucide-react";
import { siteConfig } from "@/lib/config/site";
import { Container } from "@/components/shared/Container";
import { Photo } from "@/components/shared/Photo";
import { buttonStyles } from "@/components/shared/buttonStyles";

/**
 * Save the hero photo (portrait or landscape) at /public/images/hero-dogs.jpg.
 * It sits on the right and fades into the slate background, so it needs no cut-out.
 * To move the crop, change HERO_FOCUS (e.g. "50% 15%" shows more of the top of the photo).
 */
const HERO_IMAGE = "/images/hero-dogs.jpg";
const HERO_FOCUS = "75% 30%";

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-brand-950 via-brand-700 to-brand text-white">
      {/* Photo: full-bleed on phones, right 62% from tablet up, fading into the background */}
      <div className="hero-fade absolute inset-0 -z-10 md:left-auto md:w-[62%]">
        <div className="hero-fade-bottom h-full w-full">
          <Photo
            src={HERO_IMAGE}
            alt="Happy dogs"
            sizes="(min-width: 768px) 62vw, 100vw"
            tone="none"
            priority
            className="h-full w-full"
            imageClassName="object-cover"
            imageStyle={{ objectPosition: HERO_FOCUS }}
          />
        </div>
      </div>
      {/* Keeps text readable over the photo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-950/90 via-brand-950/40 to-brand-950/10 md:bg-gradient-to-r md:from-brand-950/70 md:via-brand-950/10 md:to-transparent"
      />

      <Container className="relative flex min-h-[500px] flex-col justify-end py-12 md:justify-center lg:min-h-[560px]">
        <div className="max-w-xl">
          <h1 className="font-heading text-4xl font-extrabold leading-[1.1] drop-shadow sm:text-5xl lg:text-[3.5rem]">
            Everything Your Dog Needs,
            <span className="block text-mint">In One Place.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-white/95 drop-shadow sm:text-xl">
            Discover your next companion, shop trusted products and access professional dog-care services.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/dogs" className={buttonStyles({ variant: "primary", size: "lg" })}>
              <PawPrint className="size-5" aria-hidden="true" />
              Find a Dog
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
            <Link href="/shop" className={buttonStyles({ variant: "outlineLight", size: "lg" })}>
              <ShoppingBag className="size-5" aria-hidden="true" />
              Shop Products
              <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="absolute right-8 top-10 hidden -rotate-6 font-script text-4xl leading-tight text-white drop-shadow-lg xl:block"
        >
          {siteConfig.slogan.split(". ")[0]}.
          <br />
          {siteConfig.slogan.split(". ")[1]}
          <span className="mt-1 block h-1 w-40 -rotate-2 rounded-full bg-accent" />
        </p>
      </Container>
    </section>
  );
}

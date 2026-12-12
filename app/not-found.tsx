import Link from "next/link";
import { Container } from "@/components/shared/Container";
import { buttonStyles } from "@/components/shared/buttonStyles";

export default function NotFound() {
  return (
    <section className="bg-soft py-24">
      <Container className="max-w-xl text-center">
        <h1 className="text-3xl font-bold text-brand">We couldn’t find that page</h1>
        <p className="mt-3 text-muted">The link may be old or mistyped. Try the home page or browse our dogs and products.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className={buttonStyles({ variant: "brand" })}>Go home</Link>
          <Link href="/shop" className={buttonStyles({ variant: "primary" })}>Browse products</Link>
        </div>
      </Container>
    </section>
  );
}

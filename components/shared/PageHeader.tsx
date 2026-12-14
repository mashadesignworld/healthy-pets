import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Container } from "./Container";

export type Crumb = { label: string; href?: string };

export function PageHeader({ title, intro, crumbs = [], children }: { title: string; intro?: string; crumbs?: Crumb[]; children?: React.ReactNode }) {
  return (
    <section className="dark-surface bg-gradient-to-br from-brand-950 via-brand-700 to-brand text-white">
      <Container className="py-10 sm:py-12">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-3">
            <ol className="flex flex-wrap items-center gap-1 text-sm text-white/75">
              <li>
                <Link href="/" className="hover:text-mint">Home</Link>
              </li>
              {crumbs.map((c) => (
                <li key={c.label} className="flex items-center gap-1">
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                  {c.href ? <Link href={c.href} className="hover:text-mint">{c.label}</Link> : <span aria-current="page">{c.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {intro && <p className="mt-2 max-w-2xl text-lg text-white/85">{intro}</p>}
        {children && <div className="mt-5 flex flex-wrap gap-3">{children}</div>}
      </Container>
    </section>
  );
}

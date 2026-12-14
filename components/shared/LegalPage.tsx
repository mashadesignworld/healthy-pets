import { Container } from "./Container";
import { PageHeader } from "./PageHeader";

export function LegalPage({ title, updated, crumb, children }: { title: string; updated: string; crumb: string; children: React.ReactNode }) {
  return (
    <>
      <PageHeader title={title} crumbs={[{ label: crumb }]} />
      <Container className="max-w-3xl py-10 sm:py-14">
        <p className="text-sm text-muted">Last updated: {updated}</p>
        <div className="mt-6 space-y-8 text-ink/90 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-brand [&_li]:mt-1.5 [&_ul]:list-disc [&_ul]:pl-6">
          {children}
        </div>
      </Container>
    </>
  );
}

import { SearchX, TriangleAlert } from "lucide-react";

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-soft px-6 py-12 text-center">
      <SearchX className="mx-auto size-10 text-brand/40" aria-hidden="true" />
      <h2 className="mt-3 font-heading text-xl font-bold text-brand">{title}</h2>
      {children && <div className="mx-auto mt-2 max-w-md text-muted">{children}</div>}
    </div>
  );
}

export function ErrorState({ reason }: { reason?: string }) {
  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center">
      <TriangleAlert className="mx-auto size-9 text-red-600" aria-hidden="true" />
      <h2 className="mt-3 font-heading text-xl font-bold text-red-900">We couldn’t load this right now</h2>
      <p className="mx-auto mt-2 max-w-md text-red-900/80">
        {reason === "not-configured"
          ? "The website isn’t connected to its database yet. Check the Supabase keys in .env.local and restart the site."
          : "Please refresh the page in a moment, or message us on WhatsApp and we will help directly."}
      </p>
    </div>
  );
}

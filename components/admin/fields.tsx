import { cn } from "@/lib/utils/cn";

export const inputClass = "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink aria-[invalid=true]:border-red-600 disabled:bg-soft disabled:text-muted";

export function Field({ label, name, error, hint, optional, className, children }: {
  label: string; name: string; error?: string; hint?: string; optional?: boolean; className?: string; children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold text-brand">
        {label} {optional && <span className="font-normal text-muted">(optional)</span>}
      </label>
      {children}
      {hint && !error && <p id={`${name}-hint`} className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p id={`${name}-error`} role="alert" className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}

export function TextInput({ name, error, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { name: string; error?: string }) {
  return <input id={name} name={name} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} className={cn(inputClass, props.className)} {...props} />;
}

export function TextArea({ name, error, rows = 4, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { name: string; error?: string }) {
  return <textarea id={name} name={name} rows={rows} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} className={cn(inputClass, props.className)} {...props} />;
}

export function SelectInput({ name, error, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { name: string; error?: string }) {
  return <select id={name} name={name} aria-invalid={Boolean(error)} className={cn(inputClass, props.className)} {...props}>{children}</select>;
}

export function Check({ name, label, hint, defaultChecked, disabled, value }: { name: string; label: string; hint?: string; defaultChecked?: boolean; disabled?: boolean; value?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input type="checkbox" name={name} value={value} defaultChecked={defaultChecked} disabled={disabled} className="mt-1 size-4 rounded border-line accent-[var(--color-brand)]" />
      <span><span className="text-sm font-semibold text-ink">{label}</span>{hint && <span className="block text-xs text-muted">{hint}</span>}</span>
    </label>
  );
}

export function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <fieldset className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <legend className="px-2 font-heading text-lg font-bold text-brand">{title}</legend>
      {description && <p className="-mt-1 mb-4 text-sm text-muted">{description}</p>}
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function FormBanner({ state }: { state: { ok?: boolean; message?: string; error?: string } }) {
  if (state.error) return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800">{state.error}</p>;
  if (state.ok) return <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-900">{state.message ?? "Saved."}</p>;
  return null;
}

export function SubmitButton({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={pending} className="rounded-full bg-brand px-7 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">
      {pending ? "Saving…" : children}
    </button>
  );
}

import Link from "next/link";
import { cn } from "@/lib/utils/cn";

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold text-brand sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export const primaryLink = "inline-flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700";
export const subtleLink = "inline-flex items-center justify-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-brand hover:border-brand";

export function Badge({ tone, children }: { tone: "green" | "amber" | "grey" | "blue" | "red"; children: React.ReactNode }) {
  const tones = { green: "bg-emerald-100 text-emerald-900", amber: "bg-amber-100 text-amber-900", grey: "bg-line text-muted", blue: "bg-sky-100 text-sky-900", red: "bg-red-100 text-red-900" };
  return <span className={cn("inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone])}>{children}</span>;
}

export function Notice({ tone = "green", children }: { tone?: "green" | "amber"; children: React.ReactNode }) {
  return <p role="status" className={cn("mb-5 rounded-xl border p-3 text-sm font-medium", tone === "green" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-900")}>{children}</p>;
}

export function Card({ href, label, value, hint, tone }: { href: string; label: string; value: number; hint?: string; tone?: "alert" }) {
  return (
    <Link href={href} className={cn("rounded-2xl border bg-white p-5 shadow-card transition-shadow hover:shadow-lift", tone === "alert" ? "border-amber-300" : "border-line")}>
      <p className="text-sm font-semibold text-muted">{label}</p>
      <p className="mt-1 font-heading text-3xl font-extrabold text-brand">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </Link>
  );
}

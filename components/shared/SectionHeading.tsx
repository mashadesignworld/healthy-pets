import { cn } from "@/lib/utils/cn";

export function SectionHeading({ id, title, subtitle, align = "center", className }: { id?: string; title: string; subtitle?: string; align?: "center" | "left"; className?: string }) {
  return (
    <div className={cn(align === "center" ? "mx-auto text-center" : "text-left", "max-w-2xl", className)}>
      <h2 id={id} className="text-2xl font-bold text-brand sm:text-3xl">{title}</h2>
      {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}
    </div>
  );
}

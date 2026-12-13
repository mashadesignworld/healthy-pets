import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { SearchParams } from "@/lib/utils/params";

function hrefFor(basePath: string, params: SearchParams, page: number) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    const val = Array.isArray(v) ? v[0] : v;
    if (val && k !== "page") qs.set(k, val);
  }
  if (page > 1) qs.set("page", String(page));
  const s = qs.toString();
  return s ? `${basePath}?${s}` : basePath;
}

export function Pagination({ page, totalPages, basePath, params }: { page: number; totalPages: number; basePath: string; params: SearchParams }) {
  if (totalPages <= 1) return null;
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const list = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const item = "grid h-10 min-w-10 place-items-center rounded-full px-3 text-sm font-semibold";
  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link href={hrefFor(basePath, params, page - 1)} className={cn(item, "bg-soft text-brand hover:bg-line")} aria-label="Previous page">
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Link>
      )}
      {list.map((p, i) => (
        <span key={p} className="flex items-center gap-2">
          {i > 0 && p - list[i - 1] > 1 && <span aria-hidden="true" className="text-muted">…</span>}
          <Link
            href={hrefFor(basePath, params, p)}
            aria-current={p === page ? "page" : undefined}
            className={cn(item, p === page ? "bg-brand text-white" : "bg-soft text-brand hover:bg-line")}
          >
            {p}
          </Link>
        </span>
      ))}
      {page < totalPages && (
        <Link href={hrefFor(basePath, params, page + 1)} className={cn(item, "bg-soft text-brand hover:bg-line")} aria-label="Next page">
          <ChevronRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}

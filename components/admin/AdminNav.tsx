"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

export type AdminNavItem = { label: string; href: string; badge?: number; adminOnly?: boolean };

export function AdminNav({ items, orientation }: { items: AdminNavItem[]; orientation: "vertical" | "horizontal" }) {
  const pathname = usePathname();
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  return (
    <nav aria-label="Admin" className={orientation === "vertical" ? "flex flex-col gap-1" : "flex gap-2 overflow-x-auto"}>
      {items.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          aria-current={active(i.href) ? "page" : undefined}
          className={cn(
            "whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors",
            active(i.href) ? "bg-accent text-brand-950" : orientation === "vertical" ? "text-white/85 hover:bg-white/10" : "bg-white text-brand",
          )}
        >
          {i.label}
          {i.badge ? <span className="ml-2 rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white" aria-label={`${i.badge} new`}>{i.badge}</span> : null}
        </Link>
      ))}
    </nav>
  );
}

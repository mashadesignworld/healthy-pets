import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { signOutAction } from "@/lib/admin/actions/auth";
import type { StaffContext } from "@/lib/auth/session";
import { siteConfig } from "@/lib/config/site";
import { AdminNav, type AdminNavItem } from "./AdminNav";

const NAV: AdminNavItem[] = [
  { label: "Dashboard", href: "/admin" },
  { label: "Messages", href: "/admin/messages" },
  { label: "Dogs", href: "/admin/dogs" },
  { label: "Products", href: "/admin/products" },
  { label: "Categories", href: "/admin/categories" },
  { label: "Breeders", href: "/admin/breeders" },
  { label: "Grooming", href: "/admin/grooming" },
  { label: "Training", href: "/admin/training" },
  { label: "Team", href: "/admin/trainers" },
  { label: "Blog", href: "/admin/blog" },
  { label: "Settings", href: "/admin/settings", adminOnly: true },
  { label: "Users", href: "/admin/users", adminOnly: true },
];

export function AdminShell({ staff, newMessages = 0, children }: { staff: Pick<StaffContext, "email" | "role" | "fullName">; newMessages?: number; children: React.ReactNode }) {
  const items = NAV.filter((i) => !i.adminOnly || staff.role === "admin").map((i) => (i.href === "/admin/messages" ? { ...i, badge: newMessages } : i));
  const signOut = (
    <form action={signOutAction}>
      <button type="submit" className="flex items-center gap-2 text-sm font-semibold text-white/85 hover:text-white">
        <LogOut className="size-4" aria-hidden="true" />Sign out
      </button>
    </form>
  );
  return (
    <div className="min-h-screen bg-soft lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="dark-surface hidden flex-col bg-brand-950 p-5 text-white lg:flex">
        <Link href="/admin" className="font-heading text-xl font-extrabold">{siteConfig.name}<span className="block text-xs font-medium text-white/60">Admin</span></Link>
        <div className="mt-8 flex-1"><AdminNav items={items} orientation="vertical" /></div>
        <div className="space-y-3 border-t border-white/10 pt-4">
          <Link href="/" target="_blank" className="flex items-center gap-2 text-sm text-white/85 hover:text-white"><ExternalLink className="size-4" aria-hidden="true" />View website</Link>
          <div className="text-xs text-white/60"><span className="block truncate">{staff.fullName ?? staff.email}</span><span className="capitalize">{staff.role}</span></div>
          {signOut}
        </div>
      </aside>

      <div className="min-w-0">
        <div className="dark-surface flex items-center justify-between gap-3 bg-brand-950 px-4 py-3 text-white lg:hidden">
          <Link href="/admin" className="font-heading font-extrabold">{siteConfig.name} <span className="text-xs font-medium text-white/60">Admin</span></Link>
          {signOut}
        </div>
        <div className="border-b border-line bg-brand px-4 py-2 lg:hidden"><AdminNav items={items} orientation="horizontal" /></div>
        <div className="mx-auto max-w-6xl p-4 sm:p-8">{children}</div>
      </div>
    </div>
  );
}

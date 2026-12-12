"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { ChevronDown, Menu, ShoppingBag, User } from "lucide-react";
import { mainNav } from "@/lib/config/navigation";
import { useEnquiryList } from "@/hooks/useEnquiryList";
import { Container } from "@/components/shared/Container";
import { Logo } from "@/components/shared/Logo";
import { SearchBar } from "@/components/navigation/SearchBar";
import { MobileDrawer } from "@/components/navigation/MobileDrawer";
import { cn } from "@/lib/utils/cn";

export function Header() {
  const pathname = usePathname();
  const { count } = useEnquiryList();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href.split("?")[0]));

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white/95 backdrop-blur">
      <Container className="flex h-[68px] items-center gap-4 lg:h-[76px] lg:gap-6">
        <Logo className="shrink-0" />

        <nav aria-label="Primary" className="ml-2 hidden flex-1 lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => (
              <li key={item.label} className="group relative">
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors",
                    isActive(item.href) ? "bg-accent text-brand-950" : "text-brand hover:bg-soft",
                  )}
                >
                  {item.label}
                  {item.children && <ChevronDown className="size-3.5 transition-transform group-hover:rotate-180" aria-hidden="true" />}
                </Link>

                {item.children && (
                  <div className="invisible absolute left-0 top-full z-50 pt-2 opacity-0 transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                    <ul className="w-64 rounded-2xl border border-line bg-white p-2 shadow-lift">
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link href={child.href} className="block rounded-xl px-3 py-2.5 hover:bg-soft">
                            <span className="block text-sm font-semibold text-brand">{child.label}</span>
                            {child.description && <span className="block text-xs text-muted">{child.description}</span>}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <SearchBar className="hidden w-64 xl:block" />

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <Link
            href="/admin/login"
            aria-label="Account"
            className="hidden size-10 place-items-center rounded-full text-brand hover:bg-soft sm:grid"
          >
            <User className="size-6" aria-hidden="true" />
          </Link>
          <Link
            href="/enquiry-list"
            aria-label={`Enquiry list, ${count} ${count === 1 ? "item" : "items"}`}
            className="relative grid size-10 place-items-center rounded-full text-brand hover:bg-soft"
          >
            <ShoppingBag className="size-6" aria-hidden="true" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[11px] font-bold leading-5 text-white">
                {count}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            className="grid size-10 place-items-center rounded-full text-brand hover:bg-soft lg:hidden"
          >
            <Menu className="size-6" aria-hidden="true" />
          </button>
        </div>
      </Container>

      <MobileDrawer open={drawerOpen} onClose={closeDrawer} />
    </header>
  );
}

import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/lib/config/site";
import { cn } from "@/lib/utils/cn";

/** Logo artwork lives at /public/images/logo.png. Replace the file to change it. */
export function Logo({ variant = "dark", className }: { variant?: "dark" | "light"; className?: string }) {
  const light = variant === "light";
  return (
    <Link href="/" aria-label={`${siteConfig.name} home`} className={cn("inline-flex items-center gap-3", className)}>
      <span className={cn("shrink-0", light && "rounded-xl bg-white p-1.5")}>
        <Image
          src="/images/logo.png"
          alt=""
          width={862}
          height={722}
          priority
          className={cn("w-auto", light ? "h-14" : "h-11 sm:h-12")}
        />
      </span>
      <span className="flex flex-col">
        <span className={cn("font-heading text-lg font-extrabold leading-tight sm:text-xl", light ? "text-white" : "text-brand")}>
          {siteConfig.name}
        </span>
        <span className={cn("mt-0.5 text-[11px] leading-none tracking-wide", light ? "text-white/70" : "text-muted")}>
          {siteConfig.tagline}
        </span>
      </span>
    </Link>
  );
}

import { Search } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/** Plain GET form: works without JavaScript and lands on /shop?q=... */
export function SearchBar({ className, id = "site-search" }: { className?: string; id?: string }) {
  return (
    <form action="/shop" method="get" role="search" className={cn("relative", className)}>
      <label htmlFor={id} className="sr-only">
        Search products and breeds
      </label>
      <input
        id={id}
        name="q"
        type="search"
        placeholder="Search products, breeds..."
        className="h-11 w-full rounded-full border border-line bg-soft pl-5 pr-12 text-sm text-ink placeholder:text-muted/80"
      />
      <button
        type="submit"
        aria-label="Search"
        className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-brand hover:bg-white"
      >
        <Search className="size-5" aria-hidden="true" />
      </button>
    </form>
  );
}

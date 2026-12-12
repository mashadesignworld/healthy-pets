"use client";

import { Children, useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/** Scroll-snap carousel. Arrows appear only when there is more to scroll. Swipe works on touch. */
export function Carousel({ children, label, itemClassName }: { children: React.ReactNode; label: string; itemClassName?: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const [can, setCan] = useState({ prev: false, next: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCan({ prev: el.scrollLeft > 4, next: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [update]);

  const scrollBy = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });

  const arrow = "absolute top-1/2 z-10 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white text-brand shadow-lift hover:bg-soft";

  return (
    <div className="relative" role="region" aria-roledescription="carousel" aria-label={label}>
      <ul
        ref={ref}
        className="-my-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-1 py-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {Children.toArray(children).map((child, i) => (
          <li key={i} className={cn("shrink-0 snap-start", itemClassName)}>
            {child}
          </li>
        ))}
      </ul>
      {can.prev && (
        <button type="button" onClick={() => scrollBy(-1)} aria-label="Previous" className={cn(arrow, "-left-2 sm:-left-4")}>
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
      )}
      {can.next && (
        <button type="button" onClick={() => scrollBy(1)} aria-label="Next" className={cn(arrow, "-right-2 sm:-right-4")}>
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

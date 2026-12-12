"use client";

import { useEffect, useState } from "react";
import { Check, Plus } from "lucide-react";
import { useEnquiryList, type EnquiryItem } from "@/hooks/useEnquiryList";
import { cn } from "@/lib/utils/cn";

export function AddToEnquiryButton({ item, className }: { item: Omit<EnquiryItem, "quantity">; className?: string }) {
  const { add } = useEnquiryList();
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 1800);
    return () => clearTimeout(t);
  }, [added]);

  return (
    <button
      type="button"
      onClick={() => {
        add(item);
        setAdded(true);
      }}
      className={cn(
        "inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-sm font-semibold text-white transition-colors",
        added ? "bg-whatsapp" : "bg-brand hover:bg-brand-700",
        className,
      )}
    >
      {added ? <Check className="size-4" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
      <span aria-live="polite">{added ? "Added to list" : "Add to Enquiry"}</span>
    </button>
  );
}

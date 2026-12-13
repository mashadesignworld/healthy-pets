"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useEnquiryList } from "@/hooks/useEnquiryList";
import { messages } from "@/lib/whatsapp";
import { WhatsAppButton } from "@/components/shared/WhatsAppButton";
import { buttonStyles } from "@/components/shared/buttonStyles";

export function EnquiryListView() {
  const { ready, items, remove, setQuantity, clear } = useEnquiryList();

  if (!ready) return <p className="py-10 text-center text-muted">Loading your list…</p>;

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-soft px-6 py-12 text-center">
        <h2 className="font-heading text-xl font-bold text-brand">Your enquiry list is empty</h2>
        <p className="mx-auto mt-2 max-w-md text-muted">Tap “Add to Enquiry” on any product to build a list, then send it to us in one WhatsApp message.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className={buttonStyles({ variant: "brand" })}>Browse the shop</Link>
          <Link href="/dog-food" className={buttonStyles({ variant: "primary" })}>See dog food</Link>
        </div>
      </div>
    );
  }

  const btn = "grid size-9 place-items-center rounded-full border border-line bg-white text-brand hover:border-brand";
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
        {items.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-4 p-4">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-brand">{item.name}</p>
              <p className="text-xs capitalize text-muted">{item.kind}</p>
            </div>
            <div className="flex items-center gap-2" role="group" aria-label={`Quantity for ${item.name}`}>
              <button type="button" className={btn} onClick={() => setQuantity(item.id, item.quantity - 1)} aria-label="Decrease quantity" disabled={item.quantity <= 1}>
                <Minus className="size-4" aria-hidden="true" />
              </button>
              <span className="w-8 text-center font-semibold" aria-live="polite">{item.quantity}</span>
              <button type="button" className={btn} onClick={() => setQuantity(item.id, item.quantity + 1)} aria-label="Increase quantity">
                <Plus className="size-4" aria-hidden="true" />
              </button>
            </div>
            <button type="button" onClick={() => remove(item.id)} aria-label={`Remove ${item.name}`} className="grid size-9 place-items-center rounded-full text-red-700 hover:bg-red-50">
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      <aside className="h-fit rounded-2xl bg-soft p-5">
        <h2 className="font-heading text-lg font-bold text-brand">Send your enquiry</h2>
        <p className="mt-1 text-sm text-muted">One WhatsApp message with everything on your list. We reply with availability, prices and delivery. There is no online payment.</p>
        <WhatsAppButton message={messages.enquiryList(items.map((i) => ({ name: i.name, quantity: i.quantity })))} size="lg" className="mt-4 w-full">
          Send on WhatsApp
        </WhatsAppButton>
        <button type="button" onClick={clear} className="mt-3 w-full text-sm font-semibold text-muted underline hover:text-brand">Clear list</button>
      </aside>
    </div>
  );
}

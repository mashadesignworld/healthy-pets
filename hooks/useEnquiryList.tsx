"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type EnquiryItem = { id: string; name: string; kind: "product" | "dog" | "service"; quantity: number };

type EnquiryContextValue = {
  /** false until the saved list has been read from this device (avoids a flash of an empty list). */
  ready: boolean;
  items: EnquiryItem[];
  count: number;
  add: (item: Omit<EnquiryItem, "quantity">, quantity?: number) => void;
  remove: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  clear: () => void;
};

const STORAGE_KEY = "healthypets:enquiry-list";
const EnquiryContext = createContext<EnquiryContextValue | null>(null);

export function EnquiryProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<EnquiryItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw) as EnquiryItem[]);
    } catch {
      /* storage unavailable or corrupt: start empty */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items, loaded]);

  const add = useCallback<EnquiryContextValue["add"]>((item, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) return prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i));
      return [...prev, { ...item, quantity }];
    });
  }, []);

  const remove = useCallback((id: string) => setItems((prev) => prev.filter((i) => i.id !== id)), []);
  const setQuantity = useCallback(
    (id: string, quantity: number) =>
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: Math.max(1, quantity) } : i))),
    [],
  );
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({ ready: loaded, items, count: items.reduce((n, i) => n + i.quantity, 0), add, remove, setQuantity, clear }),
    [loaded, items, add, remove, setQuantity, clear],
  );

  return <EnquiryContext.Provider value={value}>{children}</EnquiryContext.Provider>;
}

export function useEnquiryList() {
  const ctx = useContext(EnquiryContext);
  if (!ctx) throw new Error("useEnquiryList must be used inside <EnquiryProvider>");
  return ctx;
}

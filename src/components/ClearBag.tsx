"use client";

import { useEffect } from "react";
import { bagStorageKey, checkoutStorageKey } from "@/lib/bag-storage";

export default function ClearBag({ sessionId }: { sessionId: string }) {
  useEffect(() => {
    try {
      const checkout = JSON.parse(sessionStorage.getItem(checkoutStorageKey) ?? "null");
      if (checkout?.id !== sessionId) return;
      if (localStorage.getItem(bagStorageKey) === checkout.bag) localStorage.removeItem(bagStorageKey);
      sessionStorage.removeItem(checkoutStorageKey);
    } catch {}
  }, [sessionId]);
  return null;
}

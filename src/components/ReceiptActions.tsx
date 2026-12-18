"use client";

import { Download, Mail, Printer, RefreshCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { money, variantKey, type CartItem } from "@/lib/catalog";
import type { Receipt } from "@/lib/receipt";
import { updateBag } from "@/lib/use-bag";

export default function ReceiptActions({ receipt }: { receipt: Receipt }) {
  const router = useRouter();
  const cod = receipt.method === "cod";
  const canShare = (receipt.paid || cod) && receipt.total !== undefined;
  const repeatItems = receipt.preview ? [] : receipt.items?.flatMap(item => item.variant ? [item.variant] : []) ?? [];
  const title = cod ? `PK COD order slip ${receipt.reference ?? ""}`.trim() : receipt.preview ? "PK sample receipt" : `PK test receipt ${receipt.reference ?? ""}`.trim();
  const text = [
    title,
    receipt.opened ? `${cod ? "Order placed" : "Checkout opened"} ${receipt.opened}` : "",
    cod ? "Cash on Delivery. Payment due on delivery. No payment collected." : "",
    receipt.destination ? `Destination ${receipt.destination}` : "",
    ...(receipt.items?.map(item => `${item.quantity} × ${item.title}${item.description ? " (" + item.description + ")" : ""} — ${money(item.amount)}`) ?? []),
    receipt.items === undefined ? "Item details are unavailable for this receipt." : "",
    receipt.total === undefined ? "" : `${cod ? "Amount due on delivery" : "Test total"} ${money(receipt.total)} INR`,
    "Test order. No items will ship.",
  ].filter(Boolean).join("\n");
  const file = receipt.reference ? `${receipt.reference.toLowerCase()}-${cod ? "slip" : "receipt"}.txt` : "pk-test-receipt.txt";

  function buyAgain() {
    updateBag(items => {
      const next = new Map(items.map(item => [variantKey(item), item]));
      for (const item of repeatItems) {
        const key = variantKey(item);
        const quantity = Math.min(10, (next.get(key)?.quantity ?? 0) + item.quantity);
        next.set(key, { ...item, quantity } satisfies CartItem);
      }
      return [...next.values()];
    });
    router.push("/checkout");
  }

  if (!canShare) return null;
  return <div className="receipt-actions" aria-label="Receipt actions">
    {repeatItems.length > 0 && repeatItems.length === receipt.items?.length && <button type="button" onClick={buyAgain}><RefreshCcw size={15} /> Buy again</button>}
    <a href={"data:text/plain;charset=utf-8," + encodeURIComponent(text)} download={file}><Download size={15} /> Download</a>
    <a href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text)}`}><Mail size={15} /> Email draft</a>
    <button type="button" onClick={() => window.print()}><Printer size={15} /> Print</button>
  </div>;
}

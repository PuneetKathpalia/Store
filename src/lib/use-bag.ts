"use client";

import { useMemo, useSyncExternalStore } from "react";
import { parseCartItem, type CartItem } from "./catalog";
import { bagStorageKey } from "./bag-storage";

const bagChanged = "pk:bag-change";
let fallback = "[]";

export function getBagSnapshot() {
  try { return localStorage.getItem(bagStorageKey) ?? "[]"; }
  catch { return fallback; }
}

function deserialize(snapshot: string): CartItem[] {
  try {
    const items: unknown = JSON.parse(snapshot);
    if (Array.isArray(items)) return items.map(parseCartItem).filter(item => item !== null);
  } catch {}
  return [];
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === bagStorageKey || event.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(bagChanged, listener);
  window.addEventListener("pageshow", listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(bagChanged, listener);
    window.removeEventListener("pageshow", listener);
  };
}

export function updateBag(update: (items: CartItem[]) => CartItem[]) {
  const snapshot = JSON.stringify(update(deserialize(getBagSnapshot())));
  fallback = snapshot;
  try { localStorage.setItem(bagStorageKey, snapshot); } catch {}
  window.dispatchEvent(new Event(bagChanged));
}

export function useBag() {
  const snapshot = useSyncExternalStore(subscribe, getBagSnapshot, () => null);
  const cart = useMemo(() => deserialize(snapshot ?? "[]"), [snapshot]);
  return { cart, snapshot, ready: snapshot !== null };
}

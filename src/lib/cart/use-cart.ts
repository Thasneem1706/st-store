"use client";

import { useSyncExternalStore } from "react";

import {
  addItem,
  cartCount,
  cartSubtotalFils,
  parseCart,
  removeItem,
  setQuantity,
  type CartItem,
  type NewCartItem,
} from "@/lib/cart/cart";

/**
 * The cart is saved in the browser's localStorage, so it survives a page
 * refresh and doesn't need an account.
 *
 * useSyncExternalStore is React's built-in way to read from a store that
 * lives outside React (here, localStorage). Every component that calls
 * useCart() re-renders when the cart changes, even in another tab.
 */

const STORAGE_KEY = "st-cart";
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();

// Remember the last value we parsed, so React gets the SAME array back
// until the stored text actually changes.
let lastRaw: string | null = null;
let lastItems: CartItem[] = EMPTY;

function getSnapshot(): CartItem[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw !== lastRaw) {
    lastRaw = raw;
    lastItems = parseCart(raw);
  }
  return lastItems;
}

/** On the server there is no localStorage, so the cart starts empty. */
function getServerSnapshot(): CartItem[] {
  return EMPTY;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // The "storage" event fires when another tab changes localStorage
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function save(items: CartItem[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  listeners.forEach((listener) => listener());
}

export function useCart() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return {
    items,
    count: cartCount(items),
    subtotalFils: cartSubtotalFils(items),
    add: (item: NewCartItem, quantity = 1) => save(addItem(getSnapshot(), item, quantity)),
    setQuantity: (productSizeId: string, quantity: number) =>
      save(setQuantity(getSnapshot(), productSizeId, quantity)),
    remove: (productSizeId: string) => save(removeItem(getSnapshot(), productSizeId)),
    clear: () => save([]),
  };
}

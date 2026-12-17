"use client";

import { useEffect } from "react";

import { useCart } from "@/lib/cart/use-cart";

/** Empties the cart once, after the customer comes back from Stripe. */
export function ClearCart() {
  const { clear } = useCart();
  useEffect(() => {
    clear();
    // Run only once, when the page opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}

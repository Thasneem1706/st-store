"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { useCart } from "@/lib/cart/use-cart";

/** Cart icon in the header with the number of items. */
export function CartLink({ className }: { className: string }) {
  const { count } = useCart();
  const label = count === 0 ? "Cart, empty" : `Cart, ${count} ${count === 1 ? "item" : "items"}`;

  return (
    <Link href="/cart" className={`relative ${className}`} aria-label={label}>
      <ShoppingBag aria-hidden="true" />
      {count > 0 && (
        // Yellow badge with dark text
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground ring-2 ring-background"
        >
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}

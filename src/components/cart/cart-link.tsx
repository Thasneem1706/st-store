"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { useCart } from "@/lib/cart/use-cart";

/** Cart icon in the header with the number of items. */
export function CartLink({ className }: { className: string }) {
  const { count } = useCart();
  const label = count === 0 ? "Cart, empty" : `Cart, ${count} ${count === 1 ? "item" : "items"}`;

  return (
    <Link href="/cart" className={className} aria-label={label}>
      <ShoppingBag className="size-5" aria-hidden="true" />
      <span
        aria-hidden="true"
        className="absolute top-0.5 right-0.5 flex min-w-[1.15rem] items-center justify-center rounded-full bg-ink px-1 text-[0.65rem] leading-[1.15rem] font-semibold text-white ring-2 ring-white"
      >
        {count > 9 ? "9+" : count}
      </span>
    </Link>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { Trash2 } from "lucide-react";

import { CheckoutButton } from "@/components/cart/checkout-button";
import { Button, buttonVariants } from "@/components/ui/button";
import { useCart } from "@/lib/cart/use-cart";
import { formatAED } from "@/lib/money";
import { cn } from "@/lib/utils";

export function CartView() {
  const cart = useCart();

  if (cart.items.length === 0) {
    return (
      <div className="mt-8 rounded-xl border p-10 text-center">
        <p className="text-lg font-medium">Your cart is empty.</p>
        <Link href="/" className={cn(buttonVariants({ size: "lg" }), "mt-6 h-11 px-5")}>
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_20rem]">
      <ul className="divide-y border-y">
        {cart.items.map((item) => (
          <li key={item.productSizeId} className="flex gap-4 py-5">
            <Link
              href={`/products/${item.productSlug}`}
              className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-muted"
            >
              {item.image && (
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="96px"
                  className="object-cover"
                  unoptimized={item.image.endsWith(".svg")}
                />
              )}
            </Link>

            <div className="flex flex-1 flex-col justify-between gap-2 sm:flex-row">
              <div>
                <Link
                  href={`/products/${item.productSlug}`}
                  className="font-medium underline-offset-4 hover:underline"
                >
                  {item.name}
                </Link>
                <p className="text-sm text-muted-foreground">Size {item.size}</p>
                <p className="mt-1 text-sm">{formatAED(item.priceFils)} each</p>
              </div>

              <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                <label className="flex items-center gap-2 text-sm">
                  <span>Qty</span>
                  <select
                    value={item.quantity}
                    onChange={(e) => cart.setQuantity(item.productSizeId, Number(e.target.value))}
                    className="h-9 rounded-lg border border-input bg-background px-2 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    aria-label={`Quantity of ${item.name}, size ${item.size}`}
                  >
                    {Array.from({ length: item.maxQuantity }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
                <p className="font-semibold">{formatAED(item.priceFils * item.quantity)}</p>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => cart.remove(item.productSizeId)}
                  aria-label={`Remove ${item.name}, size ${item.size}`}
                >
                  <Trash2 aria-hidden="true" />
                  Remove
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside aria-labelledby="summary-heading" className="h-fit rounded-xl border p-6">
        <h2 id="summary-heading" className="text-lg font-semibold">
          Order summary
        </h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatAED(cart.subtotalFils)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd>Free</dd>
          </div>
          <div className="flex justify-between border-t pt-2 text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatAED(cart.subtotalFils)}</dd>
          </div>
        </dl>
        <p className="mt-2 text-xs text-muted-foreground">
          Prices include VAT. The final price is confirmed at checkout.
        </p>
        <div className="mt-6">
          <CheckoutButton
            items={cart.items.map(({ productSizeId, quantity }) => ({ productSizeId, quantity }))}
          />
        </div>
      </aside>
    </div>
  );
}

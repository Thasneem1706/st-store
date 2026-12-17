"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { MAX_QUANTITY } from "@/lib/cart/cart";
import { useCart } from "@/lib/cart/use-cart";
import type { SizeStock } from "@/lib/queries/catalog";

type Props = {
  product: {
    slug: string;
    name: string;
    price_fils: number;
    image: string | null;
    sizes: SizeStock[];
  };
};

/** Size picker and "Add to cart" button on the product page. */
export function ProductPurchase({ product }: Props) {
  const cart = useCart();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const selected = product.sizes.find((s) => s.id === selectedId) ?? null;
  const inCart = cart.items.find((item) => item.productSizeId === selectedId)?.quantity ?? 0;
  const maxQuantity = selected ? Math.min(selected.stock, MAX_QUANTITY) : 0;
  const canAdd = selected !== null && inCart < maxQuantity;
  const allSoldOut = product.sizes.every((s) => s.stock === 0);

  function handleAdd() {
    if (!selected || !canAdd) return;
    cart.add({
      productSizeId: selected.id,
      productSlug: product.slug,
      name: product.name,
      size: selected.size,
      priceFils: product.price_fils,
      image: product.image,
      maxQuantity,
    });
    setMessage(`Added ${product.name}, size ${selected.size}, to your cart.`);
  }

  if (allSoldOut) {
    return <p className="rounded-lg bg-muted p-4 font-medium">Sold out in every size.</p>;
  }

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-3 text-sm font-semibold">Choose a size (EU)</legend>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
          {product.sizes.map((s) => {
            const soldOut = s.stock === 0;
            return (
              <label key={s.id} className="relative">
                <input
                  type="radio"
                  name="size"
                  value={s.id}
                  disabled={soldOut}
                  checked={selectedId === s.id}
                  onChange={() => {
                    setSelectedId(s.id);
                    setMessage("");
                  }}
                  className="peer sr-only"
                />
                <span
                  className={
                    "flex h-11 cursor-pointer items-center justify-center rounded-lg border text-sm font-medium " +
                    "peer-checked:border-foreground peer-checked:bg-foreground peer-checked:text-background " +
                    "peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50 " +
                    "peer-disabled:cursor-not-allowed peer-disabled:bg-muted peer-disabled:text-muted-foreground peer-disabled:line-through"
                  }
                >
                  {s.size}
                  {soldOut && <span className="sr-only"> (sold out)</span>}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {selected && selected.stock <= 3 && (
        <p className="text-sm font-medium">Only {selected.stock} left in size {selected.size}.</p>
      )}

      <Button
        type="button"
        size="lg"
        onClick={handleAdd}
        disabled={!canAdd}
        className="h-12 w-full text-base"
      >
        {selected === null
          ? "Select a size"
          : canAdd
            ? "Add to cart"
            : "Maximum already in your cart"}
      </Button>

      {/* aria-live reads the message out to screen-reader users */}
      <p role="status" aria-live="polite" className="text-sm">
        {message && (
          <>
            {message}{" "}
            <Link href="/cart" className="font-semibold underline underline-offset-4">
              View cart
            </Link>
          </>
        )}
      </p>
    </div>
  );
}

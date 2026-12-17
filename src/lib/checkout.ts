import { z } from "zod";

import { MAX_QUANTITY } from "@/lib/cart/cart";

/**
 * Checkout rules as plain functions, so they can be unit-tested without
 * a database or Stripe.
 */

/** The ONLY thing the browser sends at checkout: which size, and how many. */
export const checkoutLinesSchema = z
  .array(
    z.object({
      productSizeId: z.uuid(),
      quantity: z.int().min(1).max(MAX_QUANTITY),
    }),
  )
  .min(1, "Your cart is empty.")
  .max(20, "Too many different items in one order.");

export type CheckoutLine = z.infer<typeof checkoutLinesSchema>[number];

/** A size row as loaded from the database, with its product. */
export type SizeWithProduct = {
  id: string;
  size: number;
  stock: number;
  product: { id: string; name: string; price_fils: number; is_active: boolean };
};

export type PricedItem = {
  productId: string;
  productSizeId: string;
  productName: string;
  size: number;
  unitPriceFils: number;
  quantity: number;
};

export class CheckoutError extends Error {}

/** If the same size appears twice, add the quantities together. */
export function mergeLines(lines: CheckoutLine[]): CheckoutLine[] {
  const totals = new Map<string, number>();
  for (const line of lines) {
    totals.set(line.productSizeId, (totals.get(line.productSizeId) ?? 0) + line.quantity);
  }
  return [...totals].map(([productSizeId, quantity]) => ({ productSizeId, quantity }));
}

/**
 * Builds the order lines using prices FROM THE DATABASE, never from the
 * browser, and checks that everything is still for sale and in stock.
 */
export function priceCart(
  lines: CheckoutLine[],
  rows: SizeWithProduct[],
): { items: PricedItem[]; totalFils: number } {
  const rowsById = new Map(rows.map((row) => [row.id, row]));

  const items = lines.map((line): PricedItem => {
    const row = rowsById.get(line.productSizeId);
    if (!row || !row.product.is_active) {
      throw new CheckoutError("An item in your cart is no longer available. Please remove it.");
    }
    if (line.quantity > row.stock) {
      throw new CheckoutError(
        row.stock === 0
          ? `${row.product.name} in size ${row.size} has just sold out.`
          : `Only ${row.stock} left of ${row.product.name} in size ${row.size}.`,
      );
    }
    return {
      productId: row.product.id,
      productSizeId: row.id,
      productName: row.product.name,
      size: row.size,
      unitPriceFils: row.product.price_fils,
      quantity: line.quantity,
    };
  });

  const totalFils = items.reduce((sum, item) => sum + item.unitPriceFils * item.quantity, 0);
  return { items, totalFils };
}

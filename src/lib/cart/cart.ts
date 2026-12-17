import { z } from "zod";

/**
 * Cart logic as plain functions: each takes the current list of items and
 * returns a NEW list. No React and no browser APIs, so it's easy to test.
 *
 * The price saved here is only for display. At checkout the browser
 * sends just { productSizeId, quantity } and the server looks up the
 * real price in the database.
 */

export const MAX_QUANTITY = 10;

const cartItemSchema = z.object({
  productSizeId: z.uuid(),
  productSlug: z.string(),
  name: z.string(),
  size: z.number().int(),
  priceFils: z.number().int().nonnegative(),
  image: z.string().nullable(),
  /** Most the customer may add: stock at the time of adding, capped at 10. */
  maxQuantity: z.number().int().positive(),
  quantity: z.number().int().positive(),
});

export type CartItem = z.infer<typeof cartItemSchema>;
export type NewCartItem = Omit<CartItem, "quantity">;

function clampQuantity(quantity: number, maxQuantity: number): number {
  return Math.max(0, Math.min(quantity, maxQuantity, MAX_QUANTITY));
}

/** Adds an item, or increases the quantity if that size is already in the cart. */
export function addItem(items: CartItem[], item: NewCartItem, quantity = 1): CartItem[] {
  const existing = items.find((i) => i.productSizeId === item.productSizeId);
  if (existing) {
    return setQuantity(items, item.productSizeId, existing.quantity + quantity);
  }
  const clamped = clampQuantity(quantity, item.maxQuantity);
  return clamped > 0 ? [...items, { ...item, quantity: clamped }] : items;
}

/** Sets a quantity. Zero or less removes the item. */
export function setQuantity(items: CartItem[], productSizeId: string, quantity: number): CartItem[] {
  return items
    .map((item) =>
      item.productSizeId === productSizeId
        ? { ...item, quantity: clampQuantity(quantity, item.maxQuantity) }
        : item,
    )
    .filter((item) => item.quantity > 0);
}

export function removeItem(items: CartItem[], productSizeId: string): CartItem[] {
  return items.filter((item) => item.productSizeId !== productSizeId);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

/** Display-only subtotal. The real total is calculated on the server. */
export function cartSubtotalFils(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.priceFils * item.quantity, 0);
}

/** Reads a saved cart safely: anything broken or tampered with becomes an empty cart. */
export function parseCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const result = z.array(cartItemSchema).safeParse(JSON.parse(raw));
    return result.success ? result.data : [];
  } catch {
    return [];
  }
}

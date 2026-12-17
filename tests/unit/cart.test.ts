import { describe, expect, it } from "vitest";

import {
  addItem,
  cartCount,
  cartSubtotalFils,
  parseCart,
  removeItem,
  setQuantity,
  type NewCartItem,
} from "@/lib/cart/cart";

const boot: NewCartItem = {
  productSizeId: "1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
  productSlug: "ridge-chelsea-boot",
  name: "Ridge Chelsea Boot",
  size: 42,
  priceFils: 64900,
  image: null,
  maxQuantity: 3,
};

describe("cart", () => {
  it("adds a new item with quantity 1", () => {
    const items = addItem([], boot);
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(1);
  });

  it("increases the quantity when the same size is added again", () => {
    const items = addItem(addItem([], boot), boot);
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(2);
  });

  it("never goes above the stock limit", () => {
    const items = addItem([], boot, 10);
    expect(items[0].quantity).toBe(3);
  });

  it("removes an item when its quantity is set to 0", () => {
    const items = setQuantity(addItem([], boot), boot.productSizeId, 0);
    expect(items).toEqual([]);
  });

  it("removes an item", () => {
    expect(removeItem(addItem([], boot), boot.productSizeId)).toEqual([]);
  });

  it("counts items and adds up the subtotal", () => {
    const items = addItem([], boot, 2);
    expect(cartCount(items)).toBe(2);
    expect(cartSubtotalFils(items)).toBe(129800);
  });
});

describe("parseCart", () => {
  it("reads a saved cart", () => {
    const saved = JSON.stringify(addItem([], boot));
    expect(parseCart(saved)).toHaveLength(1);
  });

  it("treats broken or tampered data as an empty cart", () => {
    expect(parseCart(null)).toEqual([]);
    expect(parseCart("not json")).toEqual([]);
    expect(parseCart(JSON.stringify([{ productSizeId: "x", quantity: -1 }]))).toEqual([]);
  });
});

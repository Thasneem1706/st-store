import { describe, expect, it } from "vitest";

import {
  CheckoutError,
  checkoutLinesSchema,
  mergeLines,
  priceCart,
  type SizeWithProduct,
} from "@/lib/checkout";

const SIZE_ID = "1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed";
const OTHER_ID = "6ec0bd7f-11c0-43da-975e-2a8ad9ebae0b";

const row: SizeWithProduct = {
  id: SIZE_ID,
  size: 42,
  stock: 3,
  product: { id: "p1", name: "Ridge Chelsea Boot", price_fils: 64900, is_active: true },
};

describe("checkoutLinesSchema", () => {
  it("drops any price the browser tries to send", () => {
    const parsed = checkoutLinesSchema.parse([
      { productSizeId: SIZE_ID, quantity: 1, priceFils: 1 },
    ]);
    expect(parsed[0]).toEqual({ productSizeId: SIZE_ID, quantity: 1 });
  });

  it("rejects an empty cart, bad ids and silly quantities", () => {
    expect(checkoutLinesSchema.safeParse([]).success).toBe(false);
    expect(checkoutLinesSchema.safeParse([{ productSizeId: "1", quantity: 1 }]).success).toBe(false);
    expect(checkoutLinesSchema.safeParse([{ productSizeId: SIZE_ID, quantity: 0 }]).success).toBe(false);
    expect(checkoutLinesSchema.safeParse([{ productSizeId: SIZE_ID, quantity: 99 }]).success).toBe(false);
  });
});

describe("mergeLines", () => {
  it("adds up duplicate sizes", () => {
    expect(
      mergeLines([
        { productSizeId: SIZE_ID, quantity: 1 },
        { productSizeId: SIZE_ID, quantity: 2 },
      ]),
    ).toEqual([{ productSizeId: SIZE_ID, quantity: 3 }]);
  });
});

describe("priceCart", () => {
  it("uses the price from the database", () => {
    const { items, totalFils } = priceCart([{ productSizeId: SIZE_ID, quantity: 2 }], [row]);
    expect(items[0].unitPriceFils).toBe(64900);
    expect(items[0].productName).toBe("Ridge Chelsea Boot");
    expect(totalFils).toBe(129800);
  });

  it("refuses items that are missing or inactive", () => {
    expect(() => priceCart([{ productSizeId: OTHER_ID, quantity: 1 }], [row])).toThrow(CheckoutError);
    const inactive = { ...row, product: { ...row.product, is_active: false } };
    expect(() => priceCart([{ productSizeId: SIZE_ID, quantity: 1 }], [inactive])).toThrow(
      CheckoutError,
    );
  });

  it("refuses more than the stock", () => {
    expect(() => priceCart([{ productSizeId: SIZE_ID, quantity: 4 }], [row])).toThrow(
      "Only 3 left of Ridge Chelsea Boot in size 42.",
    );
  });
});

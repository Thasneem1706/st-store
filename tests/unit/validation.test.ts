import { describe, expect, it } from "vitest";

import { parseProductForm, validateImages } from "@/lib/validation";

function productForm(overrides: Record<string, string> = {}) {
  const form = new FormData();
  const values: Record<string, string> = {
    name: "Ridge Chelsea Boot",
    slug: "ridge-chelsea-boot",
    categoryId: "1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed",
    description: "Brown leather",
    priceAed: "19.99",
    isActive: "on",
    stock_42: "5",
    stock_43: "",
    ...overrides,
  };
  for (const [key, value] of Object.entries(values)) form.set(key, value);
  return form;
}

describe("parseProductForm", () => {
  it("converts AED to whole fils without rounding errors", () => {
    const result = parseProductForm(productForm());
    expect(result.success && result.data.priceFils).toBe(1999);
  });

  it("keeps only the sizes that have a stock number", () => {
    const result = parseProductForm(productForm());
    expect(result.success && result.data.stock).toEqual([{ size: 42, stock: 5 }]);
  });

  it("rejects a bad slug, a too-low price and negative stock", () => {
    expect(parseProductForm(productForm({ slug: "Bad Slug!" })).success).toBe(false);
    expect(parseProductForm(productForm({ priceAed: "1" })).success).toBe(false);
    expect(parseProductForm(productForm({ stock_42: "-1" })).success).toBe(false);
  });

  it("reads the active checkbox", () => {
    const form = productForm();
    form.delete("isActive");
    const result = parseProductForm(form);
    expect(result.success && result.data.isActive).toBe(false);
  });
});

describe("validateImages", () => {
  it("accepts normal photos", () => {
    expect(validateImages([{ name: "a.jpg", type: "image/jpeg", size: 1_000_000 }])).toBeNull();
  });

  it("rejects other file types and uploads over 4 MB", () => {
    expect(validateImages([{ name: "a.svg", type: "image/svg+xml", size: 100 }])).toMatch(/only JPG/);
    expect(
      validateImages([
        { name: "a.jpg", type: "image/jpeg", size: 3_000_000 },
        { name: "b.jpg", type: "image/jpeg", size: 3_000_000 },
      ]),
    ).toMatch(/4 MB/);
  });
});

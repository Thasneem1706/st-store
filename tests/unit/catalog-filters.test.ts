import { describe, expect, it } from "vitest";

import { applyFilters, parseFilters, sanitizeSearchTerm } from "@/lib/catalog-filters";

const products = [
  { name: "A", price_fils: 30000, created_at: "2026-01-01", sizes: [{ size: 42, stock: 0 }] },
  { name: "B", price_fils: 10000, created_at: "2026-03-01", sizes: [{ size: 42, stock: 2 }] },
  { name: "C", price_fils: 50000, created_at: "2026-02-01", sizes: [{ size: 40, stock: 5 }] },
];

describe("parseFilters", () => {
  it("reads valid filters from the URL and converts AED to fils", () => {
    expect(parseFilters({ size: "42", min: "200", max: "400.5", sort: "price-asc" })).toEqual({
      size: 42,
      minPriceFils: 20000,
      maxPriceFils: 40050,
      sort: "price-asc",
    });
  });

  it("ignores invalid or empty values instead of failing", () => {
    expect(parseFilters({ size: "abc", min: "", max: "-5", sort: "cheapest" })).toEqual({
      size: undefined,
      minPriceFils: undefined,
      maxPriceFils: undefined,
      sort: "newest",
    });
  });
});

describe("applyFilters", () => {
  it("only shows products where the chosen size is in stock", () => {
    const result = applyFilters(products, { size: 42, sort: "newest" });
    expect(result.map((p) => p.name)).toEqual(["B"]);
  });

  it("filters by price range", () => {
    const result = applyFilters(products, { minPriceFils: 20000, maxPriceFils: 40000, sort: "newest" });
    expect(result.map((p) => p.name)).toEqual(["A"]);
  });

  it("sorts by price and by newest", () => {
    expect(applyFilters(products, { sort: "price-asc" }).map((p) => p.name)).toEqual(["B", "A", "C"]);
    expect(applyFilters(products, { sort: "price-desc" }).map((p) => p.name)).toEqual(["C", "A", "B"]);
    expect(applyFilters(products, { sort: "newest" }).map((p) => p.name)).toEqual(["B", "C", "A"]);
  });

  it("does not change the original array", () => {
    const copy = [...products];
    applyFilters(products, { sort: "price-asc" });
    expect(products).toEqual(copy);
  });
});

describe("sanitizeSearchTerm", () => {
  it("removes characters that could break the database filter", () => {
    expect(sanitizeSearchTerm("boot%,(name)")).toBe("bootname");
  });

  it("trims, collapses spaces and limits length", () => {
    expect(sanitizeSearchTerm("  suede    loafer ")).toBe("suede loafer");
    expect(sanitizeSearchTerm("x".repeat(80))).toHaveLength(50);
  });
});

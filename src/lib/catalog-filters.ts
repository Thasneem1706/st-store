import { z } from "zod";

/**
 * Filtering and sorting for product lists.
 *
 * Filters live in the URL (?size=42&min=200&max=400&sort=price-asc), so a
 * filtered page can be bookmarked or shared. These are plain functions
 * with no database or React code, which makes them easy to unit-test.
 */

export const SHOE_SIZES = [38, 39, 40, 41, 42, 43, 44, 45, 46] as const;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
] as const;

export type SortOption = (typeof SORT_OPTIONS)[number]["value"];

export type ProductFilters = {
  size?: number;
  minPriceFils?: number;
  maxPriceFils?: number;
  sort: SortOption;
};

/** The minimum shape a product needs for filtering and sorting. */
export type FilterableProduct = {
  price_fils: number;
  created_at: string;
  sizes: { size: number; stock: number }[];
};

type SearchParams = Record<string, string | string[] | undefined>;

// Each value is validated on its own. A bad value (e.g. ?size=abc) is
// ignored instead of breaking the page.
const sizeSchema = z.coerce.number().int().min(30).max(50);
const priceSchema = z.coerce.number().min(0).max(100_000); // in AED
const sortSchema = z.enum(["newest", "price-asc", "price-desc"]);

function firstValue(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === undefined || raw.trim() === "" ? undefined : raw.trim();
}

function parseOptional<T>(schema: z.ZodType<T>, value: string | undefined): T | undefined {
  if (value === undefined) return undefined;
  const result = schema.safeParse(value);
  return result.success ? result.data : undefined;
}

/** Turns URL search params into validated filters. */
export function parseFilters(searchParams: SearchParams): ProductFilters {
  const minAed = parseOptional(priceSchema, firstValue(searchParams.min));
  const maxAed = parseOptional(priceSchema, firstValue(searchParams.max));

  return {
    size: parseOptional(sizeSchema, firstValue(searchParams.size)),
    minPriceFils: minAed === undefined ? undefined : Math.round(minAed * 100),
    maxPriceFils: maxAed === undefined ? undefined : Math.round(maxAed * 100),
    sort: parseOptional(sortSchema, firstValue(searchParams.sort)) ?? "newest",
  };
}

/** Returns a new, filtered and sorted array. The input is not changed. */
export function applyFilters<T extends FilterableProduct>(
  products: T[],
  filters: ProductFilters,
): T[] {
  const { size, minPriceFils, maxPriceFils, sort } = filters;

  const filtered = products.filter((product) => {
    if (minPriceFils !== undefined && product.price_fils < minPriceFils) return false;
    if (maxPriceFils !== undefined && product.price_fils > maxPriceFils) return false;
    if (size !== undefined) {
      // Only show products where this size is actually in stock
      return product.sizes.some((s) => s.size === size && s.stock > 0);
    }
    return true;
  });

  return filtered.sort((a, b) => {
    if (sort === "price-asc") return a.price_fils - b.price_fils;
    if (sort === "price-desc") return b.price_fils - a.price_fils;
    return b.created_at.localeCompare(a.created_at); // newest first
  });
}

/**
 * Cleans a search term before it goes into a database filter: keeps only
 * letters, numbers, spaces and hyphens, and limits the length.
 */
export function sanitizeSearchTerm(value: string | string[] | undefined): string {
  return (firstValue(value) ?? "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 50);
}

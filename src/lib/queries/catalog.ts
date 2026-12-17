import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";

/**
 * All reads of public shop data live here.
 *
 * Each function uses "use cache", so Next.js stores the result and
 * serves it to every visitor without asking the database again.
 * Everything is tagged "catalog": when an admin edits a product, or a
 * sale changes stock, we call updateTag/revalidateTag("catalog") and the
 * next visitor gets fresh data.
 *
 * Stock shown in the shop can therefore be a few moments old. That is
 * fine, because checkout always re-checks stock in the database.
 */
export const CATALOG_TAG = "catalog";

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_path: string | null;
};

export type ProductSummary = {
  id: string;
  name: string;
  slug: string;
  price_fils: number;
  images: string[];
  category: { name: string; slug: string };
};

export type SizeStock = { id: string; size: number; stock: number };

/** A product in a list, with its sizes so lists can be filtered by size. */
export type ProductListItem = ProductSummary & {
  created_at: string;
  sizes: SizeStock[];
};

export type ProductDetail = ProductListItem & { description: string };

const LIST_COLUMNS =
  "id, name, slug, price_fils, images, created_at, category:categories!inner(name, slug), sizes:product_sizes(id, size, stock)";

function sortSizes<T extends { sizes: SizeStock[] }>(product: T): T {
  return { ...product, sizes: [...product.sizes].sort((a, b) => a.size - b.size) };
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  if (!isSupabaseConfigured()) return [];

  const { data, error } = await createPublicClient()
    .from("categories")
    .select("id, name, slug, description, image_path")
    .order("sort_order");

  if (error) throw new Error(`Could not load categories: ${error.message}`);
  return data;
}

export async function getCategory(slug: string): Promise<Category | null> {
  const categories = await getCategories();
  return categories.find((category) => category.slug === slug) ?? null;
}

export async function getFeaturedProducts(limit = 8): Promise<ProductSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  if (!isSupabaseConfigured()) return [];

  const { data, error } = await createPublicClient()
    .from("products")
    .select("id, name, slug, price_fils, images, category:categories!inner(name, slug)")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(`Could not load products: ${error.message}`);
  return data;
}

/** Every active product in one category, with sizes and stock. */
export async function getCategoryProducts(categorySlug: string): Promise<ProductListItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  if (!isSupabaseConfigured()) return [];

  const { data, error } = await createPublicClient()
    .from("products")
    .select(LIST_COLUMNS)
    .eq("is_active", true)
    .eq("category.slug", categorySlug);

  if (error) throw new Error(`Could not load products: ${error.message}`);
  return data.map(sortSizes);
}

/**
 * Searches active products by name and description.
 * `term` must already be cleaned with sanitizeSearchTerm().
 */
export async function searchProducts(term: string): Promise<ProductListItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  if (!isSupabaseConfigured() || term === "") return [];

  const pattern = `"%${term}%"`;
  const { data, error } = await createPublicClient()
    .from("products")
    .select(LIST_COLUMNS)
    .eq("is_active", true)
    .or(`name.ilike.${pattern},description.ilike.${pattern}`);

  if (error) throw new Error(`Could not search products: ${error.message}`);
  return data.map(sortSizes);
}

/** One active product by its slug, or null if it doesn't exist or is inactive. */
export async function getProduct(slug: string): Promise<ProductDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  if (!isSupabaseConfigured()) return null;

  const { data, error } = await createPublicClient()
    .from("products")
    .select(`${LIST_COLUMNS}, description`)
    .eq("is_active", true)
    .eq("slug", slug)
    .maybeSingle();

  if (error) throw new Error(`Could not load product: ${error.message}`);
  return data ? sortSizes(data) : null;
}

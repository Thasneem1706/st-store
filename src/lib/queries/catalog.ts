import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";
import type { SiteContentKey } from "@/types/database";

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
  created_at: string;
  category: { name: string; slug: string };
  /** Added in the last 30 days. Worked out here, inside the cache. */
  is_new: boolean;
};

export type SizeStock = { id: string; size: number; stock: number };

/** A product in a list, with its sizes so lists can be filtered by size. */
export type ProductListItem = ProductSummary & {
  sizes: SizeStock[];
};

export type ProductDetail = ProductListItem & { description: string };

const LIST_COLUMNS =
  "id, name, slug, price_fils, images, created_at, category:categories!inner(name, slug), sizes:product_sizes(id, size, stock)";

function sortSizes<T extends { sizes: SizeStock[] }>(product: T): T {
  return { ...product, sizes: [...product.sizes].sort((a, b) => a.size - b.size) };
}

const NEW_FOR_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Adds is_new. Only called inside "use cache" functions, where reading
 * the clock is allowed (the result is stored with the cached data).
 */
function withNewFlag<T extends { created_at: string }>(product: T): T & { is_new: boolean } {
  return { ...product, is_new: Date.now() - new Date(product.created_at).getTime() < NEW_FOR_MS };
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

const SUMMARY_COLUMNS =
  "id, name, slug, price_fils, images, created_at, category:categories!inner(name, slug)";

/** The newest active products. */
export async function getNewestProducts(limit = 8): Promise<ProductSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  if (!isSupabaseConfigured()) return [];

  const { data, error } = await createPublicClient()
    .from("products")
    .select(SUMMARY_COLUMNS)
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(`Could not load products: ${error.message}`);
  return data.map(withNewFlag);
}

/**
 * "Best sellers" on the home page: products the admin marked as
 * featured. If none are marked yet, or the redesign migration has not
 * been run (no is_featured column), we show the newest products instead
 * so the home page never breaks.
 */
export async function getBestSellers(limit = 4): Promise<ProductSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  if (!isSupabaseConfigured()) return [];

  const { data, error } = await createPublicClient()
    .from("products")
    .select(SUMMARY_COLUMNS)
    .eq("is_active", true)
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || data.length === 0) return getNewestProducts(limit);
  return data.map(withNewFlag);
}

export type SiteImage = { image_path: string; alt: string };

/** Built-in photos, used until the admin uploads their own. */
const DEFAULT_SITE_IMAGES: Record<SiteContentKey, SiteImage> = {
  hero: {
    image_path: "/images/boots/boots-1.jpg",
    alt: "A pair of polished brown leather Chelsea boots",
  },
  loafer_edit: {
    image_path: "/images/loafers/loafers-2.jpg",
    alt: "A pair of brown leather loafers on a stool",
  },
  login: {
    image_path: "/images/boots/boots-3.jpg",
    alt: "Brown leather lace-up boots",
  },
};

/**
 * The large site photos (hero, Loafer Edit banner, login page), which
 * the admin can change. Falls back to the built-in photos for any key
 * that is missing, or if the site_content table doesn't exist yet.
 */
export async function getSiteContent(): Promise<Record<SiteContentKey, SiteImage>> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);

  if (!isSupabaseConfigured()) return DEFAULT_SITE_IMAGES;

  const { data, error } = await createPublicClient()
    .from("site_content")
    .select("key, image_path, alt");

  if (error) return DEFAULT_SITE_IMAGES;

  const content = { ...DEFAULT_SITE_IMAGES };
  for (const row of data) {
    content[row.key] = { image_path: row.image_path, alt: row.alt || DEFAULT_SITE_IMAGES[row.key].alt };
  }
  return content;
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
  return data.map((row) => withNewFlag(sortSizes(row)));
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
  return data.map((row) => withNewFlag(sortSizes(row)));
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
  return data ? withNewFlag(sortSizes(data)) : null;
}

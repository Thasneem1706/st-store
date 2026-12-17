import type { Metadata } from "next";
import { Suspense } from "react";

import { Filters } from "@/components/product/filters";
import { ProductGrid } from "@/components/product/product-card";
import { ProductGridSkeleton } from "@/components/product/product-grid-skeleton";
import { buttonVariants } from "@/components/ui/button";
import { applyFilters, parseFilters, sanitizeSearchTerm } from "@/lib/catalog-filters";
import { searchProducts } from "@/lib/queries/catalog";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">Search</h1>
      <Suspense fallback={<ProductGridSkeleton />}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SearchResults({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const params = await searchParams;
  const term = sanitizeSearchTerm(params.q);
  const filters = parseFilters(params);
  const products = term ? applyFilters(await searchProducts(term), filters) : [];

  return (
    <>
      <form action="/search" method="get" role="search" className="mt-6 flex gap-2">
        <label htmlFor="q" className="sr-only">
          Search shoes
        </label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={term}
          placeholder="Try “boot” or “suede”"
          className="h-11 min-w-0 flex-1 rounded-lg border border-input px-3 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        />
        <button type="submit" className={cn(buttonVariants(), "h-11 px-5")}>
          Search
        </button>
      </form>

      {term && (
        <>
          <div className="mt-6">
            <Filters action="/search" filters={filters} query={term} />
          </div>
          <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
            {products.length} {products.length === 1 ? "result" : "results"} for “{term}”
          </p>
          <div className="mt-4">
            {products.length > 0 ? (
              <ProductGrid products={products} />
            ) : (
              <p className="rounded-xl border p-8 text-center">
                Nothing found. Check the spelling or try a shorter word.
              </p>
            )}
          </div>
        </>
      )}
    </>
  );
}

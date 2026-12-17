import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Filters } from "@/components/product/filters";
import { ProductGrid } from "@/components/product/product-card";
import { ProductGridSkeleton } from "@/components/product/product-grid-skeleton";
import { applyFilters, parseFilters } from "@/lib/catalog-filters";
import { getCategory, getCategoryProducts } from "@/lib/queries/catalog";

export async function generateMetadata({
  params,
}: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  return { title: category?.name ?? "Category" };
}

/**
 * The page itself only sets up the layout. Everything that depends on the
 * URL (the slug and the filters) is inside <Suspense>, so the page frame
 * shows straight away while the products load.
 */
export default function CategoryPage({ params, searchParams }: PageProps<"/category/[slug]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Suspense fallback={<ProductGridSkeleton />}>
        <CategoryContent params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CategoryContent({ params, searchParams }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();

  const filters = parseFilters(await searchParams);
  const allProducts = await getCategoryProducts(slug);
  const products = applyFilters(allProducts, filters);

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{category.name}</h1>
      <p className="mt-2 text-muted-foreground">{category.description}</p>

      <div className="mt-6">
        <Filters action={`/category/${slug}`} filters={filters} />
      </div>

      <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
        {products.length} {products.length === 1 ? "product" : "products"}
      </p>

      <div className="mt-4">
        {products.length > 0 ? (
          <ProductGrid products={products} />
        ) : (
          <p className="rounded-xl border p-8 text-center">
            No shoes match these filters. Try another size or price.
          </p>
        )}
      </div>
    </>
  );
}

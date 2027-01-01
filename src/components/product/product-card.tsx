import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatAED } from "@/lib/money";
import type { ProductSummary } from "@/lib/queries/catalog";

/**
 * One product in a grid: a white rounded card that lifts on hover while
 * the photo slowly zooms. The whole card is one link, so keyboard users
 * tab once per product.
 */
export function ProductCard({ product }: { product: ProductSummary }) {
  const image = product.images[0];

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-card border bg-card shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:hover:translate-y-0"
    >
      <div className="relative aspect-square overflow-hidden bg-panel">
        {image && (
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06] motion-reduce:group-hover:scale-100"
            // Local SVG placeholders are served as-is
            unoptimized={image.endsWith(".svg")}
          />
        )}
        {/* "New" = added in the last 30 days: a real fact, not a fake label */}
        {product.is_new && <Badge className="absolute top-3 left-3">New</Badge>}
      </div>
      <div className="flex flex-1 items-end justify-between gap-3 p-4">
        <div className="min-w-0 space-y-1">
          <p className="text-xs text-muted-foreground">{product.category.name}</p>
          <h3 className="truncate font-medium">{product.name}</h3>
          <p className="font-semibold">{formatAED(product.price_fils)}</p>
        </div>
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-full bg-panel transition-colors duration-200 group-hover:bg-ink group-hover:text-white"
        >
          <Plus className="size-4" />
        </span>
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: ProductSummary[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

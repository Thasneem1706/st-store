import Image from "next/image";
import Link from "next/link";

import { formatAED } from "@/lib/money";
import type { ProductSummary } from "@/lib/queries/catalog";

/** One product in a grid: photo, category, name and price. */
export function ProductCard({ product }: { product: ProductSummary }) {
  const image = product.images[0];

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
        {image && (
          <Image
            src={image}
            alt={product.name}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            // Local SVG placeholders are served as-is
            unoptimized={image.endsWith(".svg")}
          />
        )}
      </div>
      <div className="mt-3 space-y-1">
        <p className="text-xs text-muted-foreground">{product.category.name}</p>
        <h3 className="font-medium leading-snug group-hover:underline group-hover:underline-offset-4">
          {product.name}
        </h3>
        <p className="font-semibold">{formatAED(product.price_fils)}</p>
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: ProductSummary[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

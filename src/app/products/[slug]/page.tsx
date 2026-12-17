import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProductPurchase } from "@/components/product/product-purchase";
import { formatAED } from "@/lib/money";
import { getProduct } from "@/lib/queries/catalog";

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  return product
    ? { title: product.name, description: product.description }
    : { title: "Product not found" };
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Suspense fallback={<ProductSkeleton />}>
        <ProductDetails params={params} />
      </Suspense>
    </div>
  );
}

async function ProductDetails({ params }: Pick<PageProps<"/products/[slug]">, "params">) {
  const { slug } = await params;
  const product = await getProduct(slug);

  // Missing AND inactive products both show the 404 page
  if (!product) notFound();

  const [mainImage, ...moreImages] = product.images;

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div className="space-y-4">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
          {mainImage && (
            <Image
              src={mainImage}
              alt={product.name}
              fill
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
              unoptimized={mainImage.endsWith(".svg")}
            />
          )}
        </div>
        {moreImages.length > 0 && (
          <div className="grid grid-cols-3 gap-4">
            {moreImages.map((src, i) => (
              <div key={src} className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                <Image
                  src={src}
                  alt={`${product.name}, photo ${i + 2}`}
                  fill
                  sizes="(min-width: 768px) 16vw, 33vw"
                  className="object-cover"
                  unoptimized={src.endsWith(".svg")}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <Link
            href={`/category/${product.category.slug}`}
            className="underline-offset-4 hover:underline"
          >
            {product.category.name}
          </Link>
        </nav>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">{product.name}</h1>
        <p className="mt-3 text-2xl font-semibold">{formatAED(product.price_fils)}</p>
        <p className="mt-1 text-sm text-muted-foreground">Includes VAT. Free delivery in the UAE.</p>
        <p className="mt-6 leading-relaxed">{product.description}</p>

        <div className="mt-8">
          <ProductPurchase
            product={{
              slug: product.slug,
              name: product.name,
              price_fils: product.price_fils,
              image: mainImage ?? null,
              sizes: product.sizes,
            }}
          />
        </div>
      </div>
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div aria-hidden="true" className="grid gap-10 md:grid-cols-2">
      <div className="aspect-square animate-pulse rounded-2xl bg-muted" />
      <div className="space-y-4">
        <div className="h-8 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-6 w-1/4 animate-pulse rounded bg-muted" />
        <div className="h-24 animate-pulse rounded bg-muted" />
      </div>
    </div>
  );
}

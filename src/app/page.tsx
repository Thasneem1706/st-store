import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ProductGrid } from "@/components/product/product-card";
import { buttonVariants } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/lib/env";
import { getCategories, getFeaturedProducts } from "@/lib/queries/catalog";
import { cn } from "@/lib/utils";

/**
 * Home page. It only reads cached catalog data, so Next.js can
 * prerender it and serve it instantly.
 */
export default async function HomePage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getFeaturedProducts(8),
  ]);

  return (
    <>
      <Hero />

      {!isSupabaseConfigured() && <SetupNotice />}

      {categories.length > 0 && (
        <section aria-labelledby="categories-heading" className="mx-auto max-w-6xl px-4 py-12">
          <h2 id="categories-heading" className="text-2xl font-bold tracking-tight">
            Shop by category
          </h2>
          <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/category/${category.slug}`}
                  className="group relative block aspect-[4/5] overflow-hidden rounded-xl bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  {category.image_path && (
                    <Image
                      src={category.image_path}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                  {/* Dark text on a white label keeps the name readable on any photo */}
                  <span className="absolute bottom-3 left-3 rounded-md bg-background px-3 py-1.5 text-sm font-semibold shadow-sm">
                    {category.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {products.length > 0 && (
        <section aria-labelledby="new-heading" className="mx-auto max-w-6xl px-4 pb-16">
          <h2 id="new-heading" className="text-2xl font-bold tracking-tight">
            New arrivals
          </h2>
          <div className="mt-6">
            <ProductGrid products={products} />
          </div>
        </section>
      )}
    </>
  );
}

function Hero() {
  return (
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 md:grid-cols-2 md:py-16">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
            Shoes for every step.
          </h1>
          <p className="mt-4 max-w-md text-lg">
            Sneakers, running shoes, loafers and boots, delivered across the UAE.
          </p>
          <Link
            href="/category/sneakers"
            className={cn(
              buttonVariants({ variant: "secondary", size: "lg" }),
              "mt-8 h-11 px-5 text-base",
            )}
          >
            Shop sneakers
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-background md:aspect-square">
          <Image
            src="/images/sneakers/sneakers-1.jpg"
            alt="A pair of colourful chunky sneakers on a white block"
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}

/** Shown only while .env.local is missing the Supabase values. */
function SetupNotice() {
  return (
    <div className="mx-auto mt-8 max-w-6xl px-4">
      <div role="status" className="rounded-xl border-2 border-dashed p-6">
        <h2 className="font-semibold">Connect Supabase to see products</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Copy <code>.env.example</code> to <code>.env.local</code>, add your Supabase URL and
          publishable key, run <code>supabase/schema.sql</code> and <code>supabase/seed.sql</code>,
          then restart <code>npm run dev</code>.
        </p>
      </div>
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Headphones, RotateCcw, ShieldCheck, Truck } from "lucide-react";

import { NewsletterForm } from "@/components/home/newsletter-form";
import { ProductGrid } from "@/components/product/product-card";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { isSupabaseConfigured } from "@/lib/env";
import { getBestSellers, getCategories, getSiteContent, type SiteImage } from "@/lib/queries/catalog";
import { cn } from "@/lib/utils";

/**
 * Home page. It only reads cached catalog data, so Next.js can
 * prerender it and serve it instantly.
 */
export default async function HomePage() {
  const [site, categories, bestSellers] = await Promise.all([
    getSiteContent(),
    getCategories(),
    getBestSellers(4),
  ]);

  return (
    <>
      <Hero image={site.hero} />

      {!isSupabaseConfigured() && <SetupNotice />}

      {categories.length > 0 && (
        <section aria-labelledby="collection-heading" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <SectionHeading id="collection-heading" eyebrow="Shop by category" title="Our Collection">
            <Link href="/shop" className="link-underline text-sm font-medium">
              View all
            </Link>
          </SectionHeading>
          <ul className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/shop/${category.slug}`}
                  className="group relative block aspect-[4/5] overflow-hidden rounded-card bg-panel shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:hover:translate-y-0"
                >
                  {category.image_path && (
                    <Image
                      src={category.image_path}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06] motion-reduce:group-hover:scale-100"
                    />
                  )}
                  {/* White label: dark text stays readable on any photo */}
                  <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-2xl bg-white/95 py-2.5 pr-2.5 pl-4 shadow-soft backdrop-blur">
                    <span className="font-heading text-lg">{category.name}</span>
                    <span
                      aria-hidden="true"
                      className="grid size-8 place-items-center rounded-full bg-ink text-white transition-transform duration-300 group-hover:rotate-45"
                    >
                      <ArrowUpRight className="size-4" />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {bestSellers.length > 0 && (
        <section aria-labelledby="best-heading" className="bg-panel/60 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading id="best-heading" eyebrow="Customer favourites" title="Best Sellers">
              <Link href="/shop" className="link-underline text-sm font-medium">
                Shop all styles
              </Link>
            </SectionHeading>
            <div className="mt-10">
              <ProductGrid products={bestSellers} />
            </div>
          </div>
        </section>
      )}

      <LoaferEdit image={site.loafer_edit} />
      <Features />
      <Newsletter />
    </>
  );
}

function Hero({ image }: { image: SiteImage }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
      <div className="grid items-center gap-10 overflow-hidden rounded-card bg-panel lg:grid-cols-2">
        <div className="animate-fade-up px-6 py-12 sm:px-12 lg:py-20">
          <p className="text-xs font-semibold tracking-[0.25em] text-gold-deep uppercase">New season</p>
          <h1 className="mt-4 font-heading text-5xl leading-[1.05] tracking-tight sm:text-6xl">
            Step in Style
            <span className="block text-gold-deep italic">Every Day</span>
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            Sneakers, running shoes, loafers and boots made for comfort and timeless style. Delivered
            across the UAE.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/shop" className={cn(buttonVariants({ size: "lg" }), "h-12 px-7 text-base")}>
              Shop now
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link
              href="#collection-heading"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-12 px-7 text-base")}
            >
              Explore collection
            </Link>
          </div>
        </div>
        <div className="relative aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[560px]">
          <Image
            src={image.image_path}
            alt={image.alt}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}

function LoaferEdit({ image }: { image: SiteImage }) {
  return (
    <section aria-labelledby="loafer-heading" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="group relative isolate overflow-hidden rounded-card bg-ink">
        <Image
          src={image.image_path}
          alt={image.alt}
          fill
          sizes="100vw"
          className="-z-10 object-cover opacity-60 transition-transform duration-[1200ms] ease-out group-hover:scale-105 motion-reduce:group-hover:scale-100"
        />
        {/* Dark fade on the left so the white text is always readable */}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/70 to-transparent" />
        <div className="max-w-lg px-6 py-16 text-white sm:px-12 sm:py-24">
          <p className="text-xs font-semibold tracking-[0.25em] text-gold uppercase">The Loafer Edit</p>
          <h2 id="loafer-heading" className="mt-4 font-heading text-4xl leading-tight sm:text-5xl">
            Effortless polish, from desk to dinner
          </h2>
          <p className="mt-5 leading-relaxed text-white/80">
            Penny, tassel and perforated loafers in soft leather and suede.
          </p>
          <Link
            href="/shop/loafers"
            className={cn(buttonVariants({ variant: "gold", size: "lg" }), "mt-8 h-12 px-7 text-base")}
          >
            Shop loafers
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

const FEATURES = [
  { icon: Truck, title: "Free delivery", text: "On UAE orders over AED 300" },
  { icon: ShieldCheck, title: "Secure checkout", text: "Payments handled by Stripe" },
  { icon: RotateCcw, title: "Easy returns", text: "Return unworn shoes within 14 days" },
  { icon: Headphones, title: "Shopping help", text: "Size and delivery guides" },
];

function Features() {
  return (
    <section aria-label="Why shop with us" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <ul className="grid gap-4 rounded-card border bg-card p-6 shadow-soft sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:p-8">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-4 lg:px-6 lg:first:pl-0">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-panel text-gold-deep">
              <Icon aria-hidden="true" className="size-5" />
            </span>
            <span>
              <span className="block font-semibold">{title}</span>
              <span className="block text-sm text-muted-foreground">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Newsletter() {
  return (
    <section aria-labelledby="newsletter-heading" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start gap-8 rounded-card bg-ink px-6 py-12 text-white sm:px-12 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-md">
          <h2 id="newsletter-heading" className="font-heading text-3xl sm:text-4xl">
            Join the Shah list
          </h2>
          <p className="mt-3 text-white/75">New arrivals and style notes, about once a month.</p>
        </div>
        <NewsletterForm />
      </div>
    </section>
  );
}

/** Shown only while .env.local is missing the Supabase values. */
function SetupNotice() {
  return (
    <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
      <div role="status" className="rounded-card border-2 border-dashed p-6">
        <h2 className="font-semibold">Connect Supabase to see products</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Copy <code>.env.example</code> to <code>.env.local</code>, add your Supabase URL and
          publishable key, run <code>supabase/schema.sql</code>, <code>supabase/seed.sql</code> and the
          files in <code>supabase/migrations/</code>, then restart <code>npm run dev</code>.
        </p>
      </div>
    </div>
  );
}

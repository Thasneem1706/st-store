"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { Logo } from "@/components/layout/logo";

const SHOP_LINKS = [
  { href: "/shop/sneakers", label: "Sneakers" },
  { href: "/shop/running-shoes", label: "Running Shoes" },
  { href: "/shop/loafers", label: "Loafers" },
  { href: "/shop/boots", label: "Boots" },
];

const CARE_LINKS = [
  { href: "/help#delivery", label: "Delivery information" },
  { href: "/help#returns", label: "Returns and refunds" },
  { href: "/help#size-guide", label: "Size guide" },
  { href: "/account", label: "Track my order" },
];

const TEST_MODE = "Demo store: payments are in test mode";

/**
 * Site footer. The home page gets the full footer with link columns;
 * every other page gets a slim one, as in the design. Both always say
 * that payments are in test mode, so nobody enters a real card.
 *
 * Reading the URL needs <Suspense>; the slim footer is shown until the
 * URL is known (on the prerendered home page it is known at build time).
 */
export function Footer() {
  return (
    <Suspense fallback={<SlimFooter />}>
      <FooterForPath />
    </Suspense>
  );
}

function FooterForPath() {
  return usePathname() === "/" ? <FullFooter /> : <SlimFooter />;
}

function FullFooter() {
  return (
    <footer className="mt-auto border-t bg-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Sneakers, running shoes, loafers and boots, delivered across the UAE.
          </p>
        </div>
        <FooterColumn title="Shop" links={SHOP_LINKS} />
        <FooterColumn title="Customer care" links={CARE_LINKS} />
        <div>
          <h2 className="font-heading text-lg">Questions?</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Read our <Link href="/help" className="link-underline text-foreground">help pages</Link> for
            delivery, returns and sizing.
          </p>
        </div>
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 Shah Footwear</p>
          <p className="font-medium text-foreground">{TEST_MODE}</p>
        </div>
      </div>
    </footer>
  );
}

function SlimFooter() {
  return (
    <footer className="mt-auto border-t bg-background">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:justify-between sm:px-6 lg:px-8">
        <Logo compact />
        <nav aria-label="Help">
          <ul className="flex flex-wrap justify-center gap-x-1">
            {["Delivery", "Returns", "Size guide", "Help"].map((label, i, all) => (
              <li key={label}>
                <Link
                  href={label === "Help" ? "/help" : `/help#${label.toLowerCase().replace(" ", "-")}`}
                  className="link-underline hover:text-foreground"
                >
                  {label}
                </Link>
                {i < all.length - 1 && <span aria-hidden="true"> · </span>}
              </li>
            ))}
          </ul>
        </nav>
        <p className="font-medium text-foreground">{TEST_MODE}</p>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="font-heading text-lg">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="link-underline hover:text-foreground">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

import Link from "next/link";
import { Search, User } from "lucide-react";

import { CartLink } from "@/components/cart/cart-link";
import { Logo } from "@/components/layout/logo";
import { NavLinks, type NavItem } from "@/components/layout/nav-links";
import { TopBar } from "@/components/layout/top-bar";
import { getCategories } from "@/lib/queries/catalog";

const iconLinkClass =
  "relative inline-flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-panel focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

/** Short names for the menu ("Running" instead of "Running Shoes"). */
const SHORT_NAMES: Record<string, string> = { "running-shoes": "Running" };

/**
 * Site header: top bar, logo, menu, search, account and cart.
 * Mobile-first: on small screens the menu becomes a row that scrolls
 * sideways, and search becomes an icon.
 */
export async function Header() {
  const categories = await getCategories();
  const items: NavItem[] = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    ...categories.map((c) => ({ href: `/shop/${c.slug}`, label: SHORT_NAMES[c.slug] ?? c.name })),
  ];

  return (
    <header className="sticky top-0 z-40">
      <TopBar />
      <div className="border-b bg-white/90 backdrop-blur-md supports-[backdrop-filter]:bg-white/80">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:h-[4.5rem] lg:px-8">
          <Logo />

          <nav aria-label="Main" className="ml-4 hidden lg:block">
            <NavLinks items={items} />
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <form action="/search" role="search" className="relative hidden md:block">
              <label htmlFor="header-search" className="sr-only">
                Search for shoes
              </label>
              <input
                id="header-search"
                type="search"
                name="q"
                placeholder="Search for shoes"
                className="h-10 w-56 rounded-full bg-panel pr-10 pl-4 text-sm placeholder:text-muted-foreground transition-[width,box-shadow] duration-300 focus:w-72 focus:ring-2 focus:ring-gold focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute top-1/2 right-1 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full hover:bg-white/70"
              >
                <Search className="size-4" aria-hidden="true" />
              </button>
            </form>
            <Link href="/search" className={`${iconLinkClass} md:hidden`} aria-label="Search">
              <Search className="size-5" aria-hidden="true" />
            </Link>
            <Link href="/account" className={iconLinkClass} aria-label="My account">
              <User className="size-5" aria-hidden="true" />
            </Link>
            <CartLink className={iconLinkClass} />
          </div>
        </div>

        <nav aria-label="Main" className="overflow-x-auto border-t lg:hidden">
          <NavLinks items={items} className="px-4 py-3 sm:px-6" />
        </nav>
      </div>
    </header>
  );
}

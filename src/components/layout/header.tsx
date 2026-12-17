import Link from "next/link";
import { Search, User } from "lucide-react";

import { CartLink } from "@/components/cart/cart-link";
import { Logo } from "@/components/layout/logo";
import { getCategories } from "@/lib/queries/catalog";

const iconLinkClass =
  "inline-flex size-10 items-center justify-center rounded-lg hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

/**
 * Site header. Mobile-first: logo and icons on one row, and the category
 * links in a second row that scrolls sideways on small screens.
 */
export async function Header() {
  const categories = await getCategories();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Logo />

        <nav aria-label="Primary" className="hidden md:block">
          <CategoryLinks categories={categories} />
        </nav>

        <div className="flex items-center gap-1">
          <Link href="/search" className={iconLinkClass} aria-label="Search">
            <Search aria-hidden="true" />
          </Link>
          <Link href="/account/orders" className={iconLinkClass} aria-label="My account">
            <User aria-hidden="true" />
          </Link>
          <CartLink className={iconLinkClass} />
        </div>
      </div>

      <nav aria-label="Categories" className="overflow-x-auto border-t md:hidden">
        <div className="px-4 py-2">
          <CategoryLinks categories={categories} />
        </div>
      </nav>
    </header>
  );
}

function CategoryLinks({ categories }: { categories: { name: string; slug: string }[] }) {
  return (
    <ul className="flex gap-1 whitespace-nowrap">
      {categories.map((category) => (
        <li key={category.slug}>
          <Link
            href={`/category/${category.slug}`}
            className="inline-block rounded-md px-3 py-2 text-sm font-medium hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {category.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { cn } from "@/lib/utils";

export type NavItem = { href: string; label: string };

type Props = { items: NavItem[]; className?: string };

/**
 * The main menu. It is a Client Component only so it can read the
 * current URL and mark the active link (aria-current + gold underline).
 *
 * The URL is only known when the page is requested, so the active mark
 * sits inside <Suspense>: the links themselves are in the prerendered
 * HTML straight away, and the gold underline appears a moment later.
 */
export function NavLinks(props: Props) {
  return (
    <Suspense fallback={<LinkList {...props} pathname={null} />}>
      <ActiveNavLinks {...props} />
    </Suspense>
  );
}

function ActiveNavLinks(props: Props) {
  return <LinkList {...props} pathname={usePathname()} />;
}

function LinkList({ items, className, pathname }: Props & { pathname: string | null }) {
  return (
    <ul className={cn("flex items-center gap-6 whitespace-nowrap", className)}>
      {items.map((item) => {
        const active =
          pathname !== null && (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href));
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="link-underline text-[0.95rem] text-foreground/85 transition-colors hover:text-foreground aria-[current=page]:text-foreground"
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

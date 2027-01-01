import Link from "next/link";

import { cn } from "@/lib/utils";

/**
 * The Shah Footwear logo: "SHAH" in Playfair Display with "FOOTWEAR"
 * spaced out underneath. It is real text, so it stays sharp and screen
 * readers can read it.
 */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Shah Footwear home"
      className={cn(
        "inline-flex flex-col items-center leading-none rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        className,
      )}
    >
      <span className="font-heading text-[1.6rem] font-medium tracking-[0.12em] text-foreground">SHAH</span>
      {!compact && (
        <span className="mt-1 text-[0.55rem] font-semibold tracking-[0.42em] text-foreground/80 pl-[0.42em]">
          FOOTWEAR
        </span>
      )}
    </Link>
  );
}

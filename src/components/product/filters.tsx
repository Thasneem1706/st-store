import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { SHOE_SIZES, SORT_OPTIONS, type ProductFilters } from "@/lib/catalog-filters";
import { cn } from "@/lib/utils";

const fieldClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none";

/**
 * Size, price and sort controls.
 *
 * This is a plain HTML form using GET: pressing "Apply" puts the values in
 * the URL, and the server renders the filtered page. It works without any
 * JavaScript and every filtered page has its own shareable link.
 */
export function Filters({
  action,
  filters,
  query,
}: {
  action: string;
  filters: ProductFilters;
  /** The search term, kept when filtering search results. */
  query?: string;
}) {
  return (
    <form
      action={action}
      method="get"
      aria-label="Filter and sort"
      className="grid grid-cols-2 items-end gap-3 rounded-xl border p-4 sm:grid-cols-[repeat(4,minmax(0,1fr))_auto]"
    >
      {query !== undefined && <input type="hidden" name="q" value={query} />}

      <label className="space-y-1 text-sm font-medium">
        <span>Size (EU)</span>
        <select name="size" defaultValue={filters.size ?? ""} className={fieldClass}>
          <option value="">Any size</option>
          {SHOE_SIZES.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>

      <label className="space-y-1 text-sm font-medium">
        <span>Min price (AED)</span>
        <input
          type="number"
          name="min"
          min={0}
          step={1}
          inputMode="numeric"
          defaultValue={filters.minPriceFils === undefined ? "" : filters.minPriceFils / 100}
          className={fieldClass}
        />
      </label>

      <label className="space-y-1 text-sm font-medium">
        <span>Max price (AED)</span>
        <input
          type="number"
          name="max"
          min={0}
          step={1}
          inputMode="numeric"
          defaultValue={filters.maxPriceFils === undefined ? "" : filters.maxPriceFils / 100}
          className={fieldClass}
        />
      </label>

      <label className="space-y-1 text-sm font-medium">
        <span>Sort by</span>
        <select name="sort" defaultValue={filters.sort} className={fieldClass}>
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <div className="col-span-2 flex gap-2 sm:col-span-1">
        <button type="submit" className={cn(buttonVariants(), "h-10 flex-1 px-4")}>
          Apply
        </button>
        <Link
          href={query ? `${action}?q=${encodeURIComponent(query)}` : action}
          className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}
        >
          Clear
        </Link>
      </div>
    </form>
  );
}

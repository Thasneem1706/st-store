import Link from "next/link";

/**
 * The ST logo: a yellow tile with dark "ST" letters, followed by the
 * word "Store". Drawn as inline SVG so it stays sharp at any size.
 */
export function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 rounded-md focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      aria-label="ST home"
    >
      <svg viewBox="0 0 64 64" className="size-9" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="#FACC15" />
        <text
          x="32"
          y="43"
          textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif"
          fontSize="30"
          fontWeight="800"
          letterSpacing="-1"
          fill="#111111"
        >
          ST
        </text>
      </svg>
      <span className="text-lg font-bold tracking-tight">ST Store</span>
    </Link>
  );
}

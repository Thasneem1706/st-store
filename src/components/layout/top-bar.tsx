/** The thin dark strip above the header with the store's promises. */
export function TopBar() {
  return (
    <div className="bg-ink text-white">
      <ul className="mx-auto flex max-w-7xl items-center justify-center gap-x-6 gap-y-1 overflow-x-auto px-4 py-2 text-xs whitespace-nowrap sm:text-[0.8rem]">
        <li>Free UAE delivery on orders over AED 300</li>
        <li aria-hidden="true" className="hidden text-white/40 sm:block">·</li>
        <li className="hidden sm:block">Secure payments</li>
        <li aria-hidden="true" className="hidden text-white/40 sm:block">·</li>
        <li className="hidden sm:block">Easy 14-day returns</li>
      </ul>
    </div>
  );
}

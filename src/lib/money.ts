/**
 * Prices are stored as whole numbers in fils (1 AED = 100 fils).
 * Whole numbers avoid floating-point mistakes like 0.1 + 0.2 = 0.30000000000000004.
 * We only divide by 100 when showing a price to a person.
 */
const aedFormatter = new Intl.NumberFormat("en-AE", {
  style: "currency",
  currency: "AED",
});

/** formatAED(34900) → "AED 349.00" */
export function formatAED(fils: number): string {
  return aedFormatter.format(fils / 100);
}

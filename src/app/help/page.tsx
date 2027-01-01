import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Help",
  description: "Delivery, returns and size guide for Shah Footwear.",
};

const SIZES = [
  { eu: 39, uk: 6, cm: 24.5 },
  { eu: 40, uk: 6.5, cm: 25 },
  { eu: 41, uk: 7.5, cm: 26 },
  { eu: 42, uk: 8, cm: 26.5 },
  { eu: 43, uk: 9, cm: 27.5 },
  { eu: 44, uk: 9.5, cm: 28 },
  { eu: 45, uk: 10.5, cm: 29 },
];

/** Static help page: delivery, returns and size guide. */
export default function HelpPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-heading text-4xl tracking-tight sm:text-5xl">Help</h1>
      <p className="mt-3 text-muted-foreground">Everything you need to know before and after you order.</p>

      <section id="delivery" aria-labelledby="delivery-heading" className="mt-12 scroll-mt-32 rounded-card border bg-card p-6 shadow-soft sm:p-8">
        <h2 id="delivery-heading" className="font-heading text-2xl">Delivery</h2>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed">
          <li>
            <strong>Standard delivery:</strong> AED 25, 2 to 4 working days across all seven emirates.
            Free on orders over AED 300.
          </li>
          <li>
            <strong>Express delivery:</strong> AED 35, next working day. Dubai addresses only.
          </li>
        </ul>
      </section>

      <section id="returns" aria-labelledby="returns-heading" className="mt-6 scroll-mt-32 rounded-card border bg-card p-6 shadow-soft sm:p-8">
        <h2 id="returns-heading" className="font-heading text-2xl">Returns and refunds</h2>
        <p className="mt-4 text-sm leading-relaxed">
          Return unworn shoes in their original box within 14 days of delivery. We refund the shoes to
          your original payment method once we receive them.
        </p>
      </section>

      <section id="size-guide" aria-labelledby="size-heading" className="mt-6 scroll-mt-32 rounded-card border bg-card p-6 shadow-soft sm:p-8">
        <h2 id="size-heading" className="font-heading text-2xl">Size guide</h2>
        <p className="mt-4 text-sm leading-relaxed">
          Our shoes use EU sizes. Measure your foot from heel to longest toe and pick the size that
          matches. If you are between sizes, choose the larger one.
        </p>
        <table className="mt-5 w-full text-left text-sm">
          <caption className="sr-only">Shoe sizes</caption>
          <thead className="border-b text-muted-foreground">
            <tr>
              <th scope="col" className="py-2 font-medium">EU</th>
              <th scope="col" className="py-2 font-medium">UK</th>
              <th scope="col" className="py-2 font-medium">Foot length (cm)</th>
            </tr>
          </thead>
          <tbody>
            {SIZES.map((row) => (
              <tr key={row.eu} className="border-b last:border-0">
                <td className="py-2">{row.eu}</td>
                <td className="py-2">{row.uk}</td>
                <td className="py-2">{row.cm}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

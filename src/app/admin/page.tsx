import type { Metadata } from "next";
import Link from "next/link";

import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { formatAED } from "@/lib/money";
import { formatDate, orderNumber } from "@/lib/orders/format";
import { getAdminOrders, getSalesStats } from "@/lib/queries/admin";

export const metadata: Metadata = { title: "Admin dashboard" };

export default async function AdminDashboardPage() {
  const [stats, recentOrders] = await Promise.all([getSalesStats(), getAdminOrders(5)]);

  const cards = [
    { label: "Total sales", value: formatAED(stats.totalFils) },
    { label: "Sales this month", value: formatAED(stats.monthFils) },
    { label: "Sales today", value: formatAED(stats.todayFils) },
    { label: "Paid orders", value: String(stats.orderCount) },
  ];

  return (
    <div className="space-y-10">
      <section aria-labelledby="sales-heading">
        <h1 id="sales-heading" className="text-2xl font-bold tracking-tight">
          Sales
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Paid, shipped and delivered orders. Days are in UAE time.
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {cards.map((card) => (
            <div key={card.label} className="rounded-xl border p-5">
              <dt className="text-sm text-muted-foreground">{card.label}</dt>
              <dd className="mt-2 text-2xl font-bold">{card.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {(stats.awaitingShipmentCount > 0 || stats.needsReviewCount > 0) && (
        <section aria-label="Needs attention" className="rounded-xl bg-accent p-5">
          <ul className="space-y-1 text-sm font-medium">
            {stats.awaitingShipmentCount > 0 && (
              <li>{stats.awaitingShipmentCount} paid order(s) waiting to be shipped.</li>
            )}
            {stats.needsReviewCount > 0 && (
              <li>
                {stats.needsReviewCount} order(s) need review: stock ran out during payment. Refund
                them in the Stripe Dashboard.
              </li>
            )}
          </ul>
        </section>
      )}

      <section aria-labelledby="recent-heading">
        <div className="flex items-center justify-between">
          <h2 id="recent-heading" className="text-xl font-semibold">
            Latest orders
          </h2>
          <Link href="/admin/orders" className="text-sm underline underline-offset-4">
            All orders
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="mt-4 text-muted-foreground">No orders yet.</p>
        ) : (
          <ul className="mt-4 divide-y border-y">
            {recentOrders.map((order) => (
              <li key={order.id}>
                <Link
                  href={`/admin/orders/${order.id}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 hover:bg-muted sm:px-2"
                >
                  <span className="font-medium">
                    {orderNumber(order.id)} · {order.customer.full_name ?? order.email}
                  </span>
                  <span className="flex items-center gap-3 text-sm">
                    <OrderStatusBadge status={order.status} />
                    {formatDate(order.created_at)}
                    <strong>{formatAED(order.total_fils)}</strong>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

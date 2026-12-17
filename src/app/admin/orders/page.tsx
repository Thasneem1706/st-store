import type { Metadata } from "next";
import Link from "next/link";

import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { formatAED } from "@/lib/money";
import { formatDate, orderNumber } from "@/lib/orders/format";
import { getAdminOrders } from "@/lib/queries/admin";

export const metadata: Metadata = { title: "Orders" };

export default async function AdminOrdersPage() {
  const orders = await getAdminOrders();

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight">Orders</h1>
      {orders.length === 0 ? (
        <p className="mt-6 text-muted-foreground">No orders yet.</p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-sm">
            <caption className="sr-only">Latest 100 orders</caption>
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th scope="col" className="py-2 font-medium">Order</th>
                <th scope="col" className="py-2 font-medium">Customer</th>
                <th scope="col" className="py-2 font-medium">Date</th>
                <th scope="col" className="py-2 font-medium">Status</th>
                <th scope="col" className="py-2 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="py-3">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-medium underline underline-offset-4"
                    >
                      {orderNumber(order.id)}
                    </Link>
                    {order.needs_review && (
                      <span className="ml-2 rounded bg-destructive/10 px-1.5 py-0.5 text-xs font-semibold text-destructive">
                        Needs review
                      </span>
                    )}
                  </td>
                  <td className="py-3">
                    <span className="block">{order.customer.full_name ?? "—"}</span>
                    <span className="block text-xs text-muted-foreground">{order.email}</span>
                  </td>
                  <td className="py-3">{formatDate(order.created_at)}</td>
                  <td className="py-3">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="py-3 text-right font-semibold">{formatAED(order.total_fils)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

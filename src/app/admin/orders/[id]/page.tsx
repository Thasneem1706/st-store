import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { OrderStatusForm } from "@/components/admin/order-status-form";
import { OrderDetails } from "@/components/orders/order-details";
import { formatDate } from "@/lib/orders/format";
import { getAdminOrder } from "@/lib/queries/admin";

export const metadata: Metadata = { title: "Order" };

export default async function AdminOrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  const order = await getAdminOrder(id);
  if (!order) notFound();

  return (
    <div className="space-y-8">
      <Link href="/admin/orders" className="text-sm underline underline-offset-4">
        ← All orders
      </Link>

      {order.needs_review && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-4 text-sm font-medium text-destructive">
          Stock ran out while this order was being paid. Refund it in the Stripe Dashboard, then
          cancel it here.
        </p>
      )}

      <OrderDetails order={order} />

      <section aria-labelledby="customer-heading" className="grid gap-6 rounded-xl border p-5 sm:grid-cols-2">
        <div>
          <h2 id="customer-heading" className="text-sm font-semibold">
            Customer
          </h2>
          <p className="mt-1 text-sm">{order.customer.full_name ?? "No name given"}</p>
          <p className="text-sm text-muted-foreground">{order.email}</p>
          {order.paid_at && (
            <p className="mt-2 text-sm text-muted-foreground">Paid on {formatDate(order.paid_at)}</p>
          )}
          {order.stripe_payment_intent_id && (
            <p className="mt-1 text-xs text-muted-foreground">
              Stripe payment: <code>{order.stripe_payment_intent_id}</code>
            </p>
          )}
        </div>
        <OrderStatusForm orderId={order.id} status={order.status} />
      </section>
    </div>
  );
}

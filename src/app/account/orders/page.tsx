import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { logOut } from "@/actions/auth";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { formatAED } from "@/lib/money";
import { formatDate, orderNumber } from "@/lib/orders/format";
import { getMyOrders } from "@/lib/queries/orders";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "My orders" };

export default function MyOrdersPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Suspense fallback={<p>Loading your orders…</p>}>
        <MyOrders />
      </Suspense>
    </div>
  );
}

async function MyOrders() {
  const user = await requireUser("/account/orders");
  const orders = await getMyOrders();

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My orders</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Logged in as {user.fullName ? `${user.fullName} (${user.email})` : user.email}
          </p>
        </div>
        <div className="flex gap-2">
          {user.role === "admin" && (
            <Link href="/admin" className={cn(buttonVariants({ variant: "secondary" }), "h-9 px-3")}>
              Admin area
            </Link>
          )}
          <form action={logOut}>
            <Button type="submit" variant="outline" className="h-9 px-3">
              Log out
            </Button>
          </form>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="mt-8 rounded-xl border p-10 text-center">
          <p>You haven’t placed any orders yet.</p>
          <Link href="/" className={cn(buttonVariants(), "mt-6 h-10 px-4")}>
            Start shopping
          </Link>
        </div>
      ) : (
        <ul className="mt-8 divide-y border-y">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/account/orders/${order.id}`}
                className="flex flex-wrap items-center justify-between gap-3 py-4 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:px-2"
              >
                <div>
                  <p className="font-medium">Order {orderNumber(order.id)}</p>
                  <p className="text-sm text-muted-foreground">{formatDate(order.created_at)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <OrderStatusBadge status={order.status} />
                  <span className="font-semibold">{formatAED(order.total_fils)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

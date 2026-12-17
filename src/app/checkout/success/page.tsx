import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ClearCart } from "@/components/cart/clear-cart";
import { OrderDetails } from "@/components/orders/order-details";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { getMyOrderBySession } from "@/lib/queries/orders";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Order confirmation" };

/**
 * Stripe sends the customer here after paying. This page only READS the
 * order. It never marks it as paid; only the verified webhook can do that.
 * If the webhook hasn't arrived yet, it says so and offers a refresh.
 */
export default function CheckoutSuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <Suspense fallback={<p>Loading your order…</p>}>
        <Confirmation searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Confirmation({ searchParams }: Pick<PageProps<"/checkout/success">, "searchParams">) {
  const { session_id } = await searchParams;
  const sessionId = typeof session_id === "string" ? session_id : "";

  await requireUser(`/checkout/success?session_id=${encodeURIComponent(sessionId)}`);
  const order = await getMyOrderBySession(sessionId);
  if (!order) notFound();

  const isPaid = order.status !== "pending" && order.status !== "cancelled";

  return (
    <>
      <ClearCart />
      {isPaid ? (
        <div className="rounded-xl bg-primary p-6 text-primary-foreground">
          <h1 className="text-2xl font-bold">Thank you! Your order is confirmed.</h1>
          <p className="mt-2">
            A confirmation email is on its way to <strong>{order.email}</strong>.
          </p>
        </div>
      ) : (
        <div role="status" className="rounded-xl border p-6">
          <h1 className="text-2xl font-bold">Confirming your payment…</h1>
          <p className="mt-2 text-muted-foreground">
            This usually takes a few seconds. Refresh the page to check again.
          </p>
          <Link
            href={`/checkout/success?session_id=${encodeURIComponent(sessionId)}`}
            className={cn(buttonVariants({ variant: "outline" }), "mt-4 h-10 px-4")}
          >
            Refresh
          </Link>
        </div>
      )}

      <div className="mt-10">
        <OrderDetails order={order} />
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/account/orders" className={cn(buttonVariants({ variant: "secondary" }), "h-10 px-4")}>
          View my orders
        </Link>
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}>
          Continue shopping
        </Link>
      </div>
    </>
  );
}

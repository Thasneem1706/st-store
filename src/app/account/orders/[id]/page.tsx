import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { OrderDetails } from "@/components/orders/order-details";
import { requireUser } from "@/lib/auth";
import { getMyOrder } from "@/lib/queries/orders";

export const metadata: Metadata = { title: "Order details" };

export default function MyOrderPage({ params }: PageProps<"/account/orders/[id]">) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/account/orders" className="text-sm underline underline-offset-4">
        ← All orders
      </Link>
      <div className="mt-6">
        <Suspense fallback={<p>Loading order…</p>}>
          <MyOrder params={params} />
        </Suspense>
      </div>
    </div>
  );
}

async function MyOrder({ params }: Pick<PageProps<"/account/orders/[id]">, "params">) {
  const { id } = await params;
  await requireUser(`/account/orders/${id}`);

  // RLS returns nothing for someone else's order, so this shows a 404
  const order = await getMyOrder(id);
  if (!order) notFound();

  return <OrderDetails order={order} />;
}

import "server-only";

import { revalidateTag } from "next/cache";
import type Stripe from "stripe";

import { CATALOG_TAG } from "@/lib/queries/catalog";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/types/database";

/**
 * What happens after Stripe tells us about a payment. Only called from the
 * webhook route, after the event's signature has been verified.
 */

/** checkout.session.completed / async_payment_succeeded */
export async function handleCheckoutPaid(session: Stripe.Checkout.Session) {
  // Some payment methods confirm later; wait for async_payment_succeeded
  if (session.payment_status !== "paid") return;

  const orderId = session.metadata?.order_id;
  if (!orderId) throw new Error(`Session ${session.id} has no order_id`);

  const shipping = session.collected_information?.shipping_details;
  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : (session.payment_intent?.id ?? "");

  // One database transaction: mark paid + reduce stock. If this event was
  // already processed, it returns false and changes nothing.
  const admin = createAdminClient();
  const { data: newlyPaid, error } = await admin.rpc("mark_order_paid", {
    p_order_id: orderId,
    p_session_id: session.id,
    p_payment_intent_id: paymentIntentId,
    p_shipping_name: shipping?.name ?? session.customer_details?.name ?? "",
    p_shipping_address: (shipping?.address ?? session.customer_details?.address ?? null) as Json,
  });
  if (error) throw new Error(`mark_order_paid failed: ${error.message}`);

  if (newlyPaid) {
    // Stock changed, so the cached shop pages should refresh
    revalidateTag(CATALOG_TAG, "max");
  }

  return orderId;
}

/** checkout.session.expired: the customer never paid */
export async function handleCheckoutExpired(session: Stripe.Checkout.Session) {
  const admin = createAdminClient();
  const { error } = await admin
    .from("orders")
    .update({ status: "cancelled" })
    .eq("stripe_session_id", session.id)
    .eq("status", "pending");
  if (error) throw new Error(`Could not cancel order: ${error.message}`);
}

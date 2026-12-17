"use server";

import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import {
  CheckoutError,
  checkoutLinesSchema,
  mergeLines,
  priceCart,
  type PricedItem,
} from "@/lib/checkout";
import { env } from "@/lib/env";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type CheckoutState = { error?: string };

/** How long the customer has to pay before the Stripe page expires. */
const SESSION_MINUTES = 30;

/**
 * Called when the customer presses "Pay" on the cart page.
 *
 * 1. Check the user is logged in and the cart data is valid.
 * 2. Load prices and stock from the database and calculate the total.
 * 3. Save a "pending" order with a copy of each item's name and price.
 * 4. Create a Stripe Checkout Session and send the customer to it.
 *
 * The order is only marked as paid later, by the Stripe webhook.
 */
export async function createCheckoutSession(
  _prev: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/cart");

  // 1. Validate what the browser sent: only size ids and quantities
  let raw: unknown;
  try {
    raw = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { error: "Your cart could not be read. Please refresh the page." };
  }
  const parsed = checkoutLinesSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const lines = mergeLines(parsed.data);

  // 2. Real prices and stock from the database
  const supabase = await createClient();
  const { data: rows, error: loadError } = await supabase
    .from("product_sizes")
    .select("id, size, stock, product:products!inner(id, name, price_fils, is_active)")
    .in(
      "id",
      lines.map((line) => line.productSizeId),
    );
  if (loadError) {
    console.error("Could not load cart items", loadError);
    return { error: "Something went wrong. Please try again." };
  }

  let priced: { items: PricedItem[]; totalFils: number };
  try {
    priced = priceCart(lines, rows);
  } catch (error) {
    if (error instanceof CheckoutError) return { error: error.message };
    throw error;
  }

  // 3. Save the pending order. Customers can't insert orders themselves
  //    (no RLS insert policy), so the server uses the admin client here.
  const admin = createAdminClient();
  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({ user_id: user.id, email: user.email, total_fils: priced.totalFils })
    .select("id")
    .single();
  if (orderError) {
    // The customer sees a friendly message; the real reason goes to the server log
    console.error("Could not create the order", orderError);
    return { error: "We couldn't create your order. Please try again." };
  }

  const { error: itemsError } = await admin.from("order_items").insert(
    priced.items.map((item) => ({
      order_id: order.id,
      product_id: item.productId,
      product_size_id: item.productSizeId,
      product_name: item.productName,
      size: item.size,
      unit_price_fils: item.unitPriceFils,
      quantity: item.quantity,
    })),
  );
  if (itemsError) {
    console.error("Could not save the order items", itemsError);
    await admin.from("orders").delete().eq("id", order.id);
    return { error: "We couldn't create your order. Please try again." };
  }

  // 4. Create the Stripe Checkout Session
  let checkoutUrl: string;
  try {
    const session = await getStripe().checkout.sessions.create(
      {
        mode: "payment",
        customer_email: user.email,
        client_reference_id: order.id,
        metadata: { order_id: order.id },
        line_items: priced.items.map((item) => ({
          quantity: item.quantity,
          price_data: {
            currency: "aed",
            unit_amount: item.unitPriceFils, // Stripe also counts in fils
            product_data: { name: `${item.productName} (EU ${item.size})` },
          },
        })),
        shipping_address_collection: { allowed_countries: ["AE"] },
        expires_at: Math.floor(Date.now() / 1000) + SESSION_MINUTES * 60,
        success_url: `${env.siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${env.siteUrl}/cart`,
      },
      // If this request is retried, Stripe returns the same session
      // instead of creating a second one.
      { idempotencyKey: `checkout-${order.id}` },
    );

    const { error: updateError } = await admin
      .from("orders")
      .update({ stripe_session_id: session.id })
      .eq("id", order.id);
    if (updateError || !session.url) throw new Error("Could not save the Stripe session");

    checkoutUrl = session.url;
  } catch (error) {
    console.error("Stripe checkout failed", error);
    await admin.from("orders").update({ status: "cancelled" }).eq("id", order.id);
    return { error: "Payment could not be started. Please try again." };
  }

  // redirect() works by throwing, so it must be outside try/catch
  redirect(checkoutUrl);
}

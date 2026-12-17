import "server-only";

import { Resend } from "resend";

import { OrderConfirmationEmail } from "@/emails/order-confirmation";
import { env } from "@/lib/env";
import { formatAED } from "@/lib/money";
import { formatAddress, orderNumber } from "@/lib/orders/format";
import { createAdminClient } from "@/lib/supabase/admin";

const SENT_STATUSES = ["paid", "shipped", "delivered"];

/**
 * Sends the order confirmation email AT MOST ONCE per order.
 *
 * Two protections against duplicates:
 * 1. orders.email_sent_at: once it's set, we never send again.
 * 2. Resend's idempotency key: if two webhook deliveries race each other,
 *    Resend accepts the same key only once, so still just one email.
 *
 * If sending fails, this throws, the webhook returns 500 and Stripe
 * retries later. Stock is not touched again on retry.
 */
export async function sendOrderConfirmationOnce(orderId: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("RESEND_API_KEY is not set: skipping the confirmation email.");
    return;
  }

  const admin = createAdminClient();
  const { data: order, error } = await admin
    .from("orders")
    .select(
      "id, status, email, total_fils, shipping_name, shipping_address, email_sent_at, customer:profiles!inner(full_name), items:order_items(product_name, size, quantity, unit_price_fils)",
    )
    .eq("id", orderId)
    .single();
  if (error) throw new Error(`Could not load order for email: ${error.message}`);

  if (order.email_sent_at || !SENT_STATUSES.includes(order.status)) return;

  const number = orderNumber(order.id);
  const { error: sendError } = await new Resend(apiKey).emails.send(
    {
      from: process.env.EMAIL_FROM || "ST Store <onboarding@resend.dev>",
      to: order.email,
      subject: `Your ST order ${number} is confirmed`,
      react: (
        <OrderConfirmationEmail
          customerName={order.customer.full_name || order.shipping_name || "there"}
          orderNumber={number}
          orderUrl={`${env.siteUrl}/account/orders/${order.id}`}
          items={order.items.map((item) => ({
            name: item.product_name,
            size: item.size,
            quantity: item.quantity,
            lineTotal: formatAED(item.unit_price_fils * item.quantity),
          }))}
          total={formatAED(order.total_fils)}
          addressLines={formatAddress(order.shipping_address)}
        />
      ),
    },
    { idempotencyKey: `order-confirmation/${order.id}` },
  );
  if (sendError) throw new Error(`Resend failed: ${sendError.message}`);

  await admin
    .from("orders")
    .update({ email_sent_at: new Date().toISOString() })
    .eq("id", order.id)
    .is("email_sent_at", null);
}

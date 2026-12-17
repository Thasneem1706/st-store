import type Stripe from "stripe";

import { sendOrderConfirmationOnce } from "@/lib/email";
import { handleCheckoutExpired, handleCheckoutPaid } from "@/lib/orders/fulfil";
import { getStripe } from "@/lib/stripe";

/**
 * Stripe calls this URL when something happens to a payment.
 *
 * Anyone on the internet could send a request here, so the first step is
 * to verify the "stripe-signature" header with our webhook secret. Only a
 * request really signed by Stripe gets past that check. This is the ONLY
 * place where an order can become "paid".
 */
export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!signature || !secret) {
    return new Response("Missing signature", { status: 400 });
  }

  // The signature is calculated over the exact raw body, so read it as text
  const body = await request.text();

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature, secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const orderId = await handleCheckoutPaid(event.data.object);
        // Runs on every delivery, but only sends if no email was sent yet
        if (orderId) await sendOrderConfirmationOnce(orderId);
        break;
      }
      case "checkout.session.expired":
        await handleCheckoutExpired(event.data.object);
        break;
      default:
        // Other events are not needed by this shop
        break;
    }
  } catch (error) {
    // A 500 makes Stripe retry later. Retrying is safe because every
    // step above can run twice without doing anything twice.
    console.error(`Webhook ${event.type} (${event.id}) failed`, error);
    return new Response("Webhook handler failed", { status: 500 });
  }

  return Response.json({ received: true });
}

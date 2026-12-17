import "server-only";

import Stripe from "stripe";

let stripe: Stripe | null = null;

/**
 * The Stripe client, created the first time it's needed. The secret key
 * stays on the server: "server-only" stops this file from ever being
 * bundled into browser code.
 */
export function getStripe(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) throw new Error("STRIPE_SECRET_KEY is missing. Add it to .env.local.");
  stripe ??= new Stripe(secretKey);
  return stripe;
}

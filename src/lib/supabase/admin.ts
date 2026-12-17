import "server-only";

import { createClient } from "@supabase/supabase-js";

import { env } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * A Supabase client with the SECRET key. It bypasses Row Level Security.
 *
 * Only used for the few trusted server tasks that customers must not be
 * able to do themselves: creating an order after the server has checked
 * the cart, and marking an order as paid from the verified Stripe webhook.
 *
 * The "server-only" import makes the build fail if this file is ever
 * imported into code that runs in the browser.
 */
export function createAdminClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("SUPABASE_SECRET_KEY is missing. Add it to .env.local.");
  }

  return createClient<Database>(env.supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

import { createClient } from "@supabase/supabase-js";

import { env } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * A Supabase client that does NOT know who is logged in.
 *
 * Used for public shop data (categories, products, stock). Because it
 * never reads cookies, its results are the same for every visitor and
 * can be cached with "use cache". Row Level Security still applies: it
 * acts as an anonymous visitor, so it only ever sees active products.
 */
export function createPublicClient() {
  return createClient<Database>(env.supabaseUrl, env.supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

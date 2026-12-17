import "server-only";

import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";

import { env } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * A Supabase client for Server Components, Server Actions and Route
 * Handlers that acts AS THE LOGGED-IN USER (read from the auth cookies).
 * Row Level Security applies, so a customer only sees their own orders.
 */
export async function createClient() {
  const cookieStore = await cookies();

  // Supabase reads the clock to check whether the login has expired.
  // io() tells Next.js that request-time work follows, so this never runs
  // while Next.js prerenders a page in advance (Partial Prefetching).
  await io();

  return createServerClient<Database>(env.supabaseUrl, env.supabasePublishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Server Components can't set cookies. That's fine: proxy.ts
          // refreshes the session cookie on every request instead.
        }
      },
    },
  });
}

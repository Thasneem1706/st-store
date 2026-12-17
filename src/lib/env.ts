/**
 * Public settings, safe to use in the browser.
 *
 * NEXT_PUBLIC_ variables are copied into the JavaScript bundle at build
 * time, so only non-secret values may start with NEXT_PUBLIC_.
 * Secret keys are read directly in server-only files (lib/supabase/admin.ts,
 * lib/stripe.ts, lib/resend.ts) and never appear here.
 */
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabasePublishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
};

/** True once both Supabase values have been added to .env.local. */
export function isSupabaseConfigured(): boolean {
  return env.supabaseUrl !== "" && env.supabasePublishableKey !== "";
}

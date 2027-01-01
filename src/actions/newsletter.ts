"use server";

import { z } from "zod";

import { createAdminClient } from "@/lib/supabase/admin";

export type NewsletterState = { ok?: boolean; error?: string };

const schema = z.object({
  email: z.email("Enter a valid email address.").max(254),
});

/**
 * Saves an email address for the newsletter.
 *
 * The newsletter table has no public access rules at all, so only the
 * server (with the secret key) can write to it, and nobody can read the
 * list from the browser. Signing up twice is fine: upsert ignores the
 * second one, and we never say whether an address was already there.
 */
export async function subscribe(_prev: NewsletterState, formData: FormData): Promise<NewsletterState> {
  const parsed = schema.safeParse({ email: String(formData.get("email") ?? "").trim().toLowerCase() });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { error } = await createAdminClient()
    .from("newsletter_subscribers")
    .upsert({ email: parsed.data.email }, { onConflict: "email", ignoreDuplicates: true });

  if (error) {
    console.error("[newsletter] could not save subscriber:", error.message);
    return { error: "Something went wrong. Please try again later." };
  }
  return { ok: true };
}

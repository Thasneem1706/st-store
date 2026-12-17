import "server-only";

import { notFound, redirect } from "next/navigation";

import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

/**
 * Who is logged in? Every protected page, Server Action and query calls
 * one of these on the server. Hiding a button in the browser is never
 * enough on its own.
 */

export type CurrentUser = {
  id: string;
  email: string;
  fullName: string | null;
  role: "customer" | "admin";
};

/** The logged-in user with their role, or null if nobody is logged in. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();

  // getUser() asks Supabase Auth to confirm the session is real
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // RLS lets a user read only their own profile row
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  return {
    id: user.id,
    email: user.email ?? "",
    fullName: profile?.full_name ?? null,
    role: profile?.role ?? "customer",
  };
}

/** Returns the user, or sends them to the login page. */
export async function requireUser(nextPath = "/account/orders"): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}

/**
 * Returns the user if they are an admin. Anyone else gets a 404, so the
 * admin area doesn't even reveal that it exists.
 */
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "admin") notFound();
  return user;
}

/** Only allow redirects to paths on this site (blocks "//evil.com"). */
export function safeRedirectPath(value: unknown, fallback = "/account/orders"): string {
  if (typeof value !== "string") return fallback;
  return value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

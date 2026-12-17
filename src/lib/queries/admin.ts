import "server-only";

import { z } from "zod";

import { requireAdmin } from "@/lib/auth";
import type { OrderDetail, OrderSummary } from "@/lib/queries/orders";
import { createClient } from "@/lib/supabase/server";

/**
 * Data for the /admin area.
 *
 * Two locks on every function:
 * 1. requireAdmin() checks the user's role on the server.
 * 2. The query runs as the logged-in user, so Row Level Security only
 *    returns all products/orders if the database also agrees they're an admin.
 */

export type AdminProductRow = {
  id: string;
  name: string;
  slug: string;
  price_fils: number;
  is_active: boolean;
  images: string[];
  category: { name: string };
  sizes: { size: number; stock: number }[];
};

export type AdminProduct = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price_fils: number;
  category_id: string;
  is_active: boolean;
  images: string[];
  sizes: { id: string; size: number; stock: number }[];
};

export type AdminOrderRow = OrderSummary & {
  email: string;
  needs_review: boolean;
  customer: { full_name: string | null };
};

export type AdminOrderDetail = OrderDetail & {
  user_id: string;
  stripe_payment_intent_id: string | null;
  customer: { full_name: string | null };
};

export type SalesStats = {
  totalFils: number;
  orderCount: number;
  todayFils: number;
  monthFils: number;
  needsReviewCount: number;
  awaitingShipmentCount: number;
};

const SOLD_STATUSES = ["paid", "shipped", "delivered"] as const;

/** "2026-12-17" in UAE time, for comparing days and months. */
function dubaiDate(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dubai" }).format(date);
}

export async function getSalesStats(): Promise<SalesStats> {
  await requireAdmin();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("orders")
    .select("total_fils, status, paid_at, needs_review")
    .in("status", [...SOLD_STATUSES]);
  if (error) throw new Error(`Could not load sales: ${error.message}`);

  const today = dubaiDate(new Date());
  const month = today.slice(0, 7);
  const stats: SalesStats = {
    totalFils: 0,
    orderCount: data.length,
    todayFils: 0,
    monthFils: 0,
    needsReviewCount: 0,
    awaitingShipmentCount: 0,
  };

  for (const order of data) {
    stats.totalFils += order.total_fils;
    const paidDay = order.paid_at ? dubaiDate(new Date(order.paid_at)) : "";
    if (paidDay === today) stats.todayFils += order.total_fils;
    if (paidDay.startsWith(month)) stats.monthFils += order.total_fils;
    if (order.needs_review) stats.needsReviewCount += 1;
    if (order.status === "paid") stats.awaitingShipmentCount += 1;
  }
  return stats;
}

export async function getAdminProducts(): Promise<AdminProductRow[]> {
  await requireAdmin();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, slug, price_fils, is_active, images, category:categories!inner(name), sizes:product_sizes(size, stock)",
    )
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load products: ${error.message}`);
  return data;
}

export async function getAdminProduct(id: string): Promise<AdminProduct | null> {
  await requireAdmin();
  if (!z.uuid().safeParse(id).success) return null;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, slug, description, price_fils, category_id, is_active, images, sizes:product_sizes(id, size, stock)",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Could not load product: ${error.message}`);
  return data;
}

export async function getAdminOrders(limit = 100): Promise<AdminOrderRow[]> {
  await requireAdmin();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, status, total_fils, created_at, paid_at, email, needs_review, customer:profiles!inner(full_name)",
    )
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Could not load orders: ${error.message}`);
  return data;
}

export async function getAdminOrder(id: string): Promise<AdminOrderDetail | null> {
  await requireAdmin();
  if (!z.uuid().safeParse(id).success) return null;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, user_id, status, total_fils, created_at, paid_at, email, shipping_name, shipping_address, needs_review, stripe_payment_intent_id, customer:profiles!inner(full_name), items:order_items(id, product_name, size, unit_price_fils, quantity)",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Could not load order: ${error.message}`);
  return data;
}

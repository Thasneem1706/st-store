import "server-only";

import { z } from "zod";

import { createClient } from "@/lib/supabase/server";
import type { Json, OrderStatus } from "@/types/database";

/**
 * Order reads for the logged-in customer.
 *
 * These use the normal (user) Supabase client, so Row Level Security
 * makes sure a customer can only ever get their OWN orders. Even a
 * guessed order id from someone else returns nothing.
 */

export type OrderItem = {
  id: string;
  product_name: string;
  size: number;
  unit_price_fils: number;
  quantity: number;
};

export type OrderSummary = {
  id: string;
  status: OrderStatus;
  total_fils: number;
  created_at: string;
  paid_at: string | null;
};

export type OrderDetail = OrderSummary & {
  email: string;
  shipping_name: string | null;
  shipping_address: Json | null;
  needs_review: boolean;
  items: OrderItem[];
};

const DETAIL_COLUMNS =
  "id, status, total_fils, created_at, paid_at, email, shipping_name, shipping_address, needs_review, items:order_items(id, product_name, size, unit_price_fils, quantity)";

/** Pending orders that were never paid are hidden from the history. */
export async function getMyOrders(): Promise<OrderSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("id, status, total_fils, created_at, paid_at")
    .neq("status", "pending")
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Could not load orders: ${error.message}`);
  return data;
}

export async function getMyOrder(orderId: string): Promise<OrderDetail | null> {
  if (!z.uuid().safeParse(orderId).success) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(DETAIL_COLUMNS)
    .eq("id", orderId)
    .maybeSingle();

  if (error) throw new Error(`Could not load order: ${error.message}`);
  return data;
}

export async function getMyOrderBySession(sessionId: string): Promise<OrderDetail | null> {
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select(DETAIL_COLUMNS)
    .eq("stripe_session_id", sessionId)
    .maybeSingle();

  if (error) throw new Error(`Could not load order: ${error.message}`);
  return data;
}

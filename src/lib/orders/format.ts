import type { Json, OrderStatus } from "@/types/database";

/** Short, readable order number: the first 8 characters of the id. */
export function orderNumber(orderId: string): string {
  return orderId.slice(0, 8).toUpperCase();
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Awaiting payment",
  paid: "Paid",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-AE", { dateStyle: "medium", timeZone: "Asia/Dubai" }).format(
    new Date(iso),
  );
}

/** Turns a Stripe address object into readable lines. */
export function formatAddress(address: Json | null): string[] {
  if (!address || typeof address !== "object" || Array.isArray(address)) return [];
  const { line1, line2, city, state, postal_code, country } = address as Record<string, unknown>;
  return [line1, line2, [city, state, postal_code].filter(Boolean).join(", "), country]
    .filter((part): part is string => typeof part === "string" && part.trim() !== "");
}

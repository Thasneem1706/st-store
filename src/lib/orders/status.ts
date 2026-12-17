import type { OrderStatus } from "@/types/database";

/**
 * Which status changes an admin may make by hand.
 *
 * "paid" is deliberately missing as a target: only the verified Stripe
 * webhook can mark an order as paid. The database enforces the same rule
 * with a trigger (see schema.sql), so it holds even if this code is bypassed.
 */
export const ADMIN_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export function canChangeStatus(from: OrderStatus, to: OrderStatus): boolean {
  return ADMIN_STATUS_TRANSITIONS[from].includes(to);
}

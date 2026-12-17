"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth";
import { canChangeStatus } from "@/lib/orders/status";
import { createClient } from "@/lib/supabase/server";

export type OrderStatusState = { error?: string; message?: string };

const schema = z.object({
  orderId: z.uuid(),
  status: z.enum(["pending", "paid", "shipped", "delivered", "cancelled"]),
});

export async function updateOrderStatus(
  _prev: OrderStatusState,
  formData: FormData,
): Promise<OrderStatusState> {
  await requireAdmin();

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Choose a valid status." };
  const { orderId, status } = parsed.data;

  const supabase = await createClient();
  const { data: order } = await supabase
    .from("orders")
    .select("status")
    .eq("id", orderId)
    .single();
  if (!order) return { error: "Order not found." };

  if (!canChangeStatus(order.status, status)) {
    return { error: `An order that is “${order.status}” can’t be changed to “${status}”.` };
  }

  const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
  if (error) return { error: `Could not update the order: ${error.message}` };

  revalidatePath(`/admin/orders/${orderId}`);
  return { message: "Status updated." };
}

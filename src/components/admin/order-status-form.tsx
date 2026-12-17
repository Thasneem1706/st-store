"use client";

import { useActionState } from "react";

import { updateOrderStatus } from "@/actions/admin-orders";
import { Button } from "@/components/ui/button";
import { ORDER_STATUS_LABELS } from "@/lib/orders/format";
import { ADMIN_STATUS_TRANSITIONS } from "@/lib/orders/status";
import type { OrderStatus } from "@/types/database";

/** Lets an admin move an order on, e.g. Paid → Shipped. */
export function OrderStatusForm({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const [state, formAction, pending] = useActionState(updateOrderStatus, {});
  const nextStatuses = ADMIN_STATUS_TRANSITIONS[status];

  if (nextStatuses.length === 0) {
    return <p className="text-sm text-muted-foreground">This order is complete. No further changes.</p>;
  }

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />
      <div className="flex flex-wrap items-end gap-2">
        <label className="space-y-1 text-sm font-medium">
          <span className="block">Change status to</span>
          <select
            name="status"
            defaultValue={nextStatuses[0]}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {nextStatuses.map((next) => (
              <option key={next} value={next}>
                {ORDER_STATUS_LABELS[next]}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit" disabled={pending} className="h-10 px-4">
          {pending ? "Updating…" : "Update"}
        </Button>
      </div>
      {state.error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="text-sm font-medium">
          {state.message}
        </p>
      )}
    </form>
  );
}

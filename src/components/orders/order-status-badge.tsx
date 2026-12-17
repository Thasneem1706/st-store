import { ORDER_STATUS_LABELS } from "@/lib/orders/format";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types/database";

// Every colour pairs dark text on a light background (or white on black)
const STYLES: Record<OrderStatus, string> = {
  pending: "bg-muted text-foreground",
  paid: "bg-primary text-primary-foreground",
  shipped: "bg-foreground text-background",
  delivered: "border border-foreground text-foreground",
  cancelled: "bg-destructive/10 text-destructive",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        STYLES[status],
      )}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}

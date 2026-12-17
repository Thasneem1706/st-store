import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { formatAED } from "@/lib/money";
import { formatAddress, formatDate, orderNumber } from "@/lib/orders/format";
import type { OrderDetail } from "@/lib/queries/orders";

/** Items, total and delivery address of one order. Used by customers and admins. */
export function OrderDetails({ order }: { order: OrderDetail }) {
  const address = formatAddress(order.shipping_address);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-semibold">Order {orderNumber(order.id)}</h2>
        <OrderStatusBadge status={order.status} />
        <span className="text-sm text-muted-foreground">{formatDate(order.created_at)}</span>
      </div>

      <table className="w-full text-sm">
        <caption className="sr-only">Items in this order</caption>
        <thead className="border-b text-left text-muted-foreground">
          <tr>
            <th scope="col" className="py-2 font-medium">Item</th>
            <th scope="col" className="py-2 font-medium">Size</th>
            <th scope="col" className="py-2 text-right font-medium">Qty</th>
            <th scope="col" className="py-2 text-right font-medium">Price</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {order.items.map((item) => (
            <tr key={item.id}>
              <td className="py-3">{item.product_name}</td>
              <td className="py-3">{item.size}</td>
              <td className="py-3 text-right">{item.quantity}</td>
              <td className="py-3 text-right">{formatAED(item.unit_price_fils * item.quantity)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t font-semibold">
          <tr>
            <td colSpan={3} className="py-3">Total</td>
            <td className="py-3 text-right">{formatAED(order.total_fils)}</td>
          </tr>
        </tfoot>
      </table>

      {address.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold">Delivery address</h3>
          <address className="mt-1 text-sm not-italic text-muted-foreground">
            {order.shipping_name && <span className="block">{order.shipping_name}</span>}
            {address.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
        </div>
      )}
    </div>
  );
}

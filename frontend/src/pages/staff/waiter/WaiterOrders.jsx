import { useMemo } from "react";
import { Clock3, ShoppingBag, Utensils } from "lucide-react";

import { useSSE } from "../../../context/SSEContext.jsx";

const ORDER_EVENTS = [
  "order.created",
  "order.updated",
  "order.status_updated",
  "order.deleted",
];

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-700",
  preparing: "bg-blue-100 text-blue-700",
  ready: "bg-green-100 text-green-700",
  completed: "bg-stone-100 text-stone-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function WaiterOrders() {
  const { events } = useSSE();

  const orders = useMemo(() => {
    const orderMap = new Map();

    // Process oldest events first to reconstruct current order state.
    const sortedEvents = events
      .filter((event) => ORDER_EVENTS.includes(event.type))
      .slice()
      .reverse();

    for (const event of sortedEvents) {
      const order = event.data;

      if (!order?.id) continue;

      if (event.type === "order.deleted") {
        orderMap.delete(order.id);
        continue;
      }

      const previousOrder = orderMap.get(order.id);

      orderMap.set(order.id, {
        ...previousOrder,
        ...order,
        id: order.id,
      });
    }

    return Array.from(orderMap.values()).sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at),
    );
  }, [events]);

  return (
    <section className="mt-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-stone-800">
            Incoming Orders
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Monitor customer orders in real time.
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-12 text-center">
          <ShoppingBag
            size={32}
            className="mx-auto mb-3 text-stone-400"
          />
          <h3 className="font-semibold text-stone-700">
            No orders yet
          </h3>
          <p className="mt-1 text-sm text-stone-500">
            New customer orders will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              {/* Order header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-stone-400">
                    ORDER ID
                  </p>
                  <h3 className="mt-1 font-bold text-stone-800">
                    #{order.id.slice(0, 8).toUpperCase()}
                  </h3>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                    STATUS_STYLES[order.status] ||
                    "bg-stone-100 text-stone-600"
                  }`}
                >
                  {order.status || "Unknown"}
                </span>
              </div>

              {/* Table and time */}
              <div className="mt-4 flex flex-wrap items-center gap-4 text-base text-stone-500">
                <span className="flex items-center gap-1.5">
                  <Utensils size={15} />
                  Table {order.table_number || "N/A"}
                </span>

                <span className="flex items-center gap-1.5">
                  <Clock3 size={15} />
                  {order.created_at
                    ? new Date(order.created_at).toLocaleTimeString(
                        "en-IN",
                        {
                          hour: "2-digit",
                          minute: "2-digit",
                        },
                      )
                    : "Time unavailable"}
                </span>
              </div>

              {/* Food items */}
              <div className="mt-2 border-t border-stone-100 pt-3">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-400">
                  Ordered Items
                </p>

                <div className="space-y-3">
                  {(order.items || []).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5  shrink-0 rounded-sm border ${
                            item.veg_nonveg === "veg"
                              ? "border-green-600"
                              : "border-red-600"
                          }`}
                        />

                        <span className="truncate font-medium text-stone-700">
                          {item.name}
                        </span>

                        <span className="shrink-0 text-stone-500 font-bold">
                          ×  {item.quantity}
                        </span>
                      </div>

                      <span className="shrink-0 font-medium text-stone-700">
                        ₹{Number(item.line_total || 0).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total */}
              <div className="mt-2 flex items-center justify-between border-t border-stone-100 pt-3">
                <span className="text-sm font-semibold text-stone-600">
                  Total Amount
                </span>

                <span className="text-lg font-bold text-orange-600">
                  ₹{Number(order.total_amount || 0).toFixed(2)}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

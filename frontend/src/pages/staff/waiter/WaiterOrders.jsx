import { useMemo } from "react";
import emptyOrder from "../../../assets/empty_orders.png";

import { useSSE } from "../../../context/SSEContext.jsx";
import OrderCard from "../../../components/OrderCard.jsx";

const ORDER_EVENTS = [
  "order.created",
  "order.updated",
  "order.status_updated",
  "order.deleted",
];

export default function WaiterOrders({role="waiter"}) {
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
      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-12 text-center">
          <img
            src={emptyOrder}
            alt="No orders available"
            className="
              mx-auto
              
              md:h-60 md:w-100
              lg:h-60 lg:w-100
              object-contain
            "
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} role={role} />
          ))}
        </div>
      )}
    </section>
  );
}

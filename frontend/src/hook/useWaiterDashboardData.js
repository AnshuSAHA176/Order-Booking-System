import { useMemo } from "react";
import { useSSE } from "../context/SSEContext.jsx";

const ORDER_EVENTS = [
  "order.created",
  "order.updated",
  "order.status_updated",
  "order.deleted",
];

export default function useWaiterDashboardData() {
  const { events } = useSSE();

  // Reconstruct the latest order state from SSE events.
  const orders = useMemo(() => {
    const orderMap = new Map();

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
      (a, b) =>
        new Date(b.created_at) - new Date(a.created_at),
    );
  }, [events]);

  // Orders grouped by their current status.
  const newOrders = useMemo(
    () => orders.filter((order) => order.status === "pending"),
    [orders],
  );

  const preparingOrders = useMemo(
    () => orders.filter((order) => order.status === "preparing"),
    [orders],
  );

  // All waiter.called events received in this SSE session.
  const waiterCalls = useMemo(
    () => events.filter((event) => event.type === "waiter.called"),
    [events],
  );

  return {
    orders,
    newOrders,
    preparingOrders,
    waiterCalls,
  };
}
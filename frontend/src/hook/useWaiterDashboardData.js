import { useMemo } from "react";
import { useSSE } from "../context/SSEContext.jsx";

const ORDER_EVENTS = [
  "order.created",
  "order.updated",
  "order.status_updated",
  "order.deleted",
];

export default function useWaiterDashboardData() {
  const { events, orders } = useSSE();

  // Reconstruct the latest order state from SSE events.
  const todaysOrders = useMemo(() => {
    return [...orders].sort(
      (a, b) =>
        new Date(b.created_at) - new Date(a.created_at),
    );
  }, [orders]);

  // Orders grouped by their current status.
  const newOrders = useMemo(
  () => todaysOrders.filter((order) => order.status === "pending"),
  [todaysOrders],
);

const preparingOrders = useMemo(
  () => todaysOrders.filter((order) => order.status === "preparing"),
  [todaysOrders],
);

const CancelOrders = useMemo(
  () => todaysOrders.filter((order) => order.status === "cancelled"),
  [todaysOrders],
)

  // All waiter.called events received in this SSE session.
  const waiterCalls = useMemo(
    () => events.filter((event) => event.type === "waiter.called"),
    [events],
  );

  return {
    orders: todaysOrders,
    newOrders,
    preparingOrders,
    CancelOrders,
    waiterCalls,
  };
}
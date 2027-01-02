import { createContext, useContext, useEffect, useRef, useState } from "react";

import { useAuth } from "./AuthContext.jsx";
import { fetchOrders } from "../service/orderService.js";

const SSEProvider = createContext(null);

const SSE_URL = `${import.meta.env.VITE_BASE_URL}/orders/stream`;

const EVENT_TYPES = [
  "waiter.called",
  "order.created",
  "order.updated",
  "order.deleted",
  "order.status_updated",
];

export function SSEContext({ children }) {
  const { hashRole } = useAuth();

  const [events, setEvents] = useState([]);
  const [orders, setOrders] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState("disconnected");

  const eventSourceRef = useRef(null);
  const eventIdRef = useRef(0);

  const today = [
    new Date().getFullYear(),
    String(new Date().getMonth() + 1).padStart(2, "0"),
    String(new Date().getDate()).padStart(2, "0"),
  ].join("-");


  useEffect(() => {
    const loadTodaysOrder = async () => {
    if (!hashRole) {
      setConnectionStatus("disconnected");
      setEvents([]);
      return;
    }

    
    const data = await  fetchOrders(today);
    
    const todaysOrder = Array.isArray(data)
          ? data
          : (data.orders ?? data.data ?? []);

    setOrders(todaysOrder);

    const eventSource = new EventSource(SSE_URL, {
      withCredentials: true,
    });

    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      setConnectionStatus("connected");
      console.log("SSE connected.");
    };

    eventSource.onerror = () => {
      setConnectionStatus(
        eventSource.readyState === EventSource.CONNECTING
          ? "reconnecting"
          : "disconnected",
      );
    };

    const handleSSEEvent = (event) => {
      try {
        const payload = JSON.parse(event.data);

        const newEvent = {
          id: ++eventIdRef.current,
          type: event.type,
          data: payload,
          receivedAt: new Date().toISOString(),
        };

        setEvents((previousEvents) => [newEvent, ...previousEvents]);
        // Don't modify orders for waiter call events.
        if (event.type !== "waiter.called") {
          const incomingOrder = payload.order ?? payload;

          if (incomingOrder?.id == null) {
            console.warn("Order ID missing in SSE payload:", payload);
            return;
          }

          setOrders((previousOrders) => {
            // Remove deleted orders.
            if (event.type === "order.deleted") {
              return previousOrders.filter(
                (order) => String(order.id) !== String(incomingOrder.id),
              );
            }

            const orderExists = previousOrders.some(
              (order) => String(order.id) === String(incomingOrder.id),
            );

            // Update existing order.
            if (orderExists) {
              return previousOrders.map((order) =>
                String(order.id) === String(incomingOrder.id)
                  ? { ...order, ...incomingOrder }
                  : order,
              );
            }

            // Add newly created order.
            return [incomingOrder, ...previousOrders];
          });
        }

        console.log("SSE event:", newEvent);
      } catch (error) {
        console.error("Invalid SSE payload:", error);
      }
    };

    EVENT_TYPES.forEach((eventType) => {
      eventSource.addEventListener(eventType, handleSSEEvent);
    });

    return () => {
      EVENT_TYPES.forEach((eventType) => {
        eventSource.removeEventListener(eventType, handleSSEEvent);
      });

      eventSource.close();

      if (eventSourceRef.current === eventSource) {
        eventSourceRef.current = null;
      }
    };
  };
  loadTodaysOrder();
  }, [hashRole]);

  const clearEvents = () => {
    setEvents([]);
  };

  return (
    <SSEProvider.Provider
      value={{
        events,
        orders,
        connectionStatus,
        clearEvents,
      }}
    >
      {children}
    </SSEProvider.Provider>
  );
}

export function useSSE() {
  const context = useContext(SSEProvider);

  if (!context) {
    throw new Error("useSSE must be used inside SSEProvider.");
  }

  return context;
}

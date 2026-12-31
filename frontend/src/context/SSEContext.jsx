
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { useAuth } from "./AuthContext.jsx";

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
  const [connectionStatus, setConnectionStatus] =
    useState("disconnected");

  const eventSourceRef = useRef(null);
  const eventIdRef = useRef(0);

  useEffect(() => {
    if (!hashRole) {
      setConnectionStatus("disconnected");
      setEvents([]);
      return;
    }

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

        setEvents((previousEvents) => [
          newEvent,
          ...previousEvents,
        ]);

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
  }, [hashRole]);

  const clearEvents = () => {
    setEvents([]);
  };

  return (
    <SSEProvider.Provider
      value={{
        events,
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

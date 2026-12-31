
import { useSSE } from "../context/SSEContext.jsx";

export default function SSEConnectionStatus() {
  const { connectionStatus } = useSSE();

  const statusConfig = {
    connected: {
      label: "Live",
      color: "bg-green-500",
    },
    connecting: {
      label: "Connecting...",
      color: "bg-yellow-500",
    },
    reconnecting: {
      label: "Reconnecting...",
      color: "bg-yellow-500",
    },
    disconnected: {
      label: "Disconnected",
      color: "bg-red-500",
    },
  };

  const status = statusConfig[connectionStatus] ?? statusConfig.disconnected;

  return (
    <div className="flex items-center gap-2 text-sm text-stone-600">
      {/* Pulsing indicator */}
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        <span
          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${status.color}`}
        />
        <span
          className={`relative inline-flex h-2.5 w-2.5 rounded-full ${status.color}`}
        />
      </span>
      <span>{status.label}</span>
    </div>
  );
}

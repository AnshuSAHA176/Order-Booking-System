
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
      <span className={`h-2 w-2 rounded-full ${status.color}`} />
      <span>{status.label}</span>
    </div>
  );
}

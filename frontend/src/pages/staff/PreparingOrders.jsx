import SSEConnectionStatus from "../../components/SSEConnectionStatus.jsx";
import useWaiterDashboardData from "../../hook/useWaiterDashboardData.js";
import WaiterOrders from "./waiter/WaiterOrders.jsx";

export default function PreparingOrders() {
  const { preparingOrders } = useWaiterDashboardData();
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F8F5F1] px-4 py-8 sm:px-6 lg:px-10">
      {/* Background Decoration */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-orange-200/30 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-32 -left-24 h-72 w-72 rounded-full bg-orange-100/40 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">
        {/* Dashboard Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <h1 className="text-2xl font-bold tracking-tight text-stone-900">
              All Preparing Orders
            </h1>

            <p className="text-sm text-stone-500">
              Monitor orders and customer requests.
            </p>
          </div>

          {/* SSE Connection */}
          <div className="shrink-0 rounded-full border border-stone-50/100 bg-white/80 px-2 py-1 shadow-sm">
            <SSEConnectionStatus />
          </div>
        </header>

        {/* Incoming Orders */}
        <section className="mt-6">
          <WaiterOrders role="waiter" orders={preparingOrders} />
        </section>
      </div>
    </main>
  );
}

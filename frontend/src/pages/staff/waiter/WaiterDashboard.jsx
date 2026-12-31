import { ShoppingBag, ChefHat, BellRing } from "lucide-react";

import SSEConnectionStatus from "../../../components/SSEConnectionStatus.jsx";
import WaiterOrders from "./WaiterOrders.jsx";

import useWaiterDashboardData from "../../../hook/useWaiterDashboardData.js";

export default function WaiterDashboard() {
  const { newOrders, preparingOrders, waiterCalls } = useWaiterDashboardData();

  const stats = [
    {
      title: "New Orders",
      count: newOrders.length,
    },
    {
      title: "Preparing Orders",
      count: preparingOrders.length,
    },
    {
      title: "Waiter Calls",
      count: waiterCalls.length,
    },
  ];

  return (
    <main className="min-h-screen bg-[#F8F7F4] px-3 py-5 sm:px-5 sm:py-6 lg:px-8">
      {/* Dashboard Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-stone-800 sm:text-2xl">
            Waiter Dashboard
          </h2>

          <p className="mt-1 text-xs text-stone-500 sm:text-sm">
            Monitor orders and customer requests.
          </p>
        </div>

        <SSEConnectionStatus />
      </div>

      {/* Summary Statistics */}
      <div className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="min-w-0 rounded-xl border border-stone-200/80 bg-white px-2.5 py-3.5 sm:px-4 sm:py-4"
          >
            <p className="truncate text-[10px] font-medium text-stone-500 sm:text-sm">
              {stat.title}
            </p>

            <h3 className="mt-2 text-xl font-semibold leading-none text-stone-800 sm:text-2xl">
              {stat.count}
            </h3>
          </div>
        ))}
      </div>

      {/* Incoming Orders */}
      <div className="mt-7">
        <WaiterOrders />
      </div>
    </main>
  );
}

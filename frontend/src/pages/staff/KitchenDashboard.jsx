
import SSEConnectionStatus from "../../components/SSEConnectionStatus.jsx";
import WaiterOrders from "./waiter//WaiterOrders.jsx";

import useWaiterDashboardData from "../../hook/useWaiterDashboardData.js";

import { ShoppingBag, ChefHat, Activity } from "lucide-react";

import { Link } from "react-router-dom";

const statsConfig = [
  {
    title: "New Orders",
    icon: ShoppingBag,
    key: "newOrders",
  },
  {
    title: "Preparing",
    icon: ChefHat,
    key: "preparingOrders",
    to: "/waiter/ready-preparing",
  },
];

export default function WaiterDashboard() {
  const { newOrders, preparingOrders } = useWaiterDashboardData();

  const counts = {
    newOrders: newOrders.length,
    preparingOrders: preparingOrders.length,
  };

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
                  Kitchen Dashboard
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
    
            {/* Summary Statistics */}
            <section
              aria-label="Dashboard statistics"
              className="
                mt-5 grid grid-cols-2
                justify-start gap-3 sm:gap-4
                lg:grid-cols-[repeat(3,minmax(0,260px))]
                lg:gap-8
              "
            >
              {statsConfig.map((stat) => {
                const Icon = stat.icon;

                //If stat.to exists, use React Router's Link  Otherwise, use a normal HTML div.
            const CardWrapper = stat.to ? Link : "div"; //cradwwrapper is tag like if it become link tag or div

    
                return (
                  <CardWrapper
                key={stat.key}
                {...(stat.to ? { to: stat.to } : {})}
                className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
              >
                  <article
                    key={stat.key}
                    className="
              group relative min-w-0 overflow-hidden
              rounded-2xl border border-white/90
              bg-gradient-to-br from-white/90 to-orange-50/70
              p-3 shadow-[0_4px_20px_rgba(120,53,15,0.04)]
              backdrop-blur-xl transition-all duration-300
              hover:-translate-y-0.5 hover:shadow-md
              sm:p-4
            "
                  >
                    {/* Decorative Layer */}
                    <div className="pointer-events-none absolute -bottom-8 -right-8 h-20 w-20 rounded-full bg-orange-200/20 blur-xl" />
    
                    <div className="relative">
                      {/* Icon */}
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-orange-100 bg-orange-100/70 text-[#EA580C] sm:h-10 sm:w-10">
                        <Icon size={19} strokeWidth={2} />
                      </div>
    
                      {/* Count */}
                      <h2 className="mt-3 text-2xl font-bold leading-none tracking-tight text-stone-900">
                        {counts[stat.key]}
                      </h2>
    
                      {/* Label */}
                      <p className="mt-2 truncate text-xs font-medium text-stone-500 sm:text-sm">
                        {stat.title}
                      </p>
                    </div>
                  </article>
                  </CardWrapper>
                );
              })}
            </section>
    
            {/* Incoming Orders */}
            <section className="mt-6">
              <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-100 bg-orange-100/70 text-[#EA580C]">
                    <Activity size={21} />
                  </div>
    
                  <div>
                    <h2 className="text-lg font-bold tracking-tight text-stone-900">
                      New Orders
                    </h2>
    
                    <p className="mt-1 text-xs text-stone-500 sm:text-sm">
                      Monitor customer orders in real time.
                    </p>
                  </div>
                </div>
              </div>
    
              <WaiterOrders role="kitchen" orders={newOrders}/>
            </section>
          </div>
        </main>
  );
}

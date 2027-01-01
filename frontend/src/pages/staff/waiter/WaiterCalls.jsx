
import {
  Clock3,
  CalendarDays,
  MessageSquareText,
  Utensils,
  BellRing,
} from "lucide-react";

import useWaiterDashboardData from "../../../hook/useWaiterDashboardData.js";

export default function WaiterCalls() {
  const { waiterCalls } = useWaiterDashboardData();

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F8F5F1] px-4 py-6 sm:px-6 lg:px-8">

      {/* Background Decoration */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-orange-200/30 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-32 -left-24 h-72 w-72 rounded-full bg-orange-100/40 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">

        {/* Page Header */}
        <header className="flex items-center justify-between gap-3">

          <div className="min-w-0 space-y-2">
            <h1 className="text-2xl font-bold tracking-tight text-stone-900">
              Waiter Calls
            </h1>

            <p className="text-sm text-stone-500">
              Manage customer requests in real time.
            </p>
          </div>

          {/* Call Count */}
          <div className="flex shrink-0 items-center gap-2 rounded-full border border-stone-200/70 bg-white/80 px-3 py-2 shadow-sm backdrop-blur-xl">

            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#EA580C]" />
            </span>

            <span className="text-xs font-semibold text-stone-700 sm:text-sm">
              {waiterCalls.length}{" "}
              {waiterCalls.length === 1 ? "Call" : "Calls"}
            </span>

          </div>

        </header>

        {/* Section Heading */}
        <section className="mt-8">

          <div className="mb-5 flex items-center gap-3">

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-100 bg-orange-100/70 text-[#EA580C]">
              <BellRing size={21} strokeWidth={2} />
            </div>

            <div>
              <h2 className="text-lg font-bold tracking-tight text-stone-900">
                Customer Requests
              </h2>

              <p className="mt-1 text-xs text-stone-500 sm:text-sm">
                Respond to customers who need assistance.
              </p>
            </div>

          </div>

          {/* Empty State */}
          {waiterCalls.length === 0 ? (

            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-orange-200/80 bg-white/55 px-5 py-12 text-center shadow-sm backdrop-blur-xl">

              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-orange-100 bg-orange-50/80 text-[#EA580C]">
                <MessageSquareText size={30} strokeWidth={1.7} />
              </div>

              <h3 className="text-lg font-semibold text-stone-800">
                No waiter calls yet
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-relaxed text-stone-500">
                New customer requests will appear here automatically when someone needs assistance.
              </p>

              <div className="mt-5 flex items-center gap-2 rounded-full border border-green-100 bg-green-50/80 px-4 py-2">
                <span className="h-2 w-2 rounded-full bg-green-500" />

                <span className="text-xs font-medium text-green-700">
                  Listening for requests
                </span>
              </div>

            </div>

          ) : (

            /* Waiter Call Cards */
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">

              {waiterCalls.map((call) => {

                const calledAt = new Date(call.data.called_at);

                const validDate = !Number.isNaN(calledAt.getTime());

                return (
                  <article
                    key={call.id}
                    className="
                      group relative overflow-hidden
                      rounded-2xl border border-white/90
                      border-l-4 border-l-[#EA580C]
                      bg-white/75 p-4
                      shadow-[0_4px_20px_rgba(120,53,15,0.04)]
                      backdrop-blur-xl
                      transition-all duration-300
                      hover:-translate-y-1 hover:shadow-md
                      sm:p-5
                    "
                  >

                    {/* Decorative Background */}
                    <div className="pointer-events-none absolute -bottom-10 -right-10 h-28 w-28 rounded-full bg-orange-100/40 blur-2xl" />

                    <div className="relative">

                      {/* Card Header */}
                      <div className="flex items-start justify-between gap-3">

                        <div className="flex min-w-0 items-center gap-3">

                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-100 bg-orange-100/70 text-[#EA580C]">
                            <Utensils size={21} strokeWidth={2} />
                          </div>

                          <div className="min-w-0">

                            <p className="text-xs font-medium uppercase tracking-wide text-stone-400">
                              Customer Request
                            </p>

                            <h3 className="mt-1 truncate text-lg font-bold text-stone-900">
                              Table {call.data.table_number ?? "N/A"}
                            </h3>

                          </div>

                        </div>

                        {/* Status */}
                        <span className="shrink-0 rounded-full border border-orange-100 bg-orange-50/80 px-3 py-1 text-xs font-semibold text-orange-700">
                          New
                        </span>

                      </div>

                      {/* Date and Time */}
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 border-t border-stone-100 pt-3">

                        <span className="flex items-center gap-1.5 text-xs text-stone-500">
                          <CalendarDays size={15} className="text-stone-400" />

                          {validDate
                            ? calledAt.toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })
                            : "Date unavailable"}
                        </span>

                        <span className="flex items-center gap-1.5 text-xs text-stone-500">
                          <Clock3 size={15} className="text-stone-400" />

                          {validDate
                            ? calledAt.toLocaleTimeString("en-IN", {
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true,
                              })
                            : "Time unavailable"}
                        </span>

                      </div>

                      {/* Customer Message */}
                      <div className="mt-2 rounded-xl border border-stone-100/80 bg-stone-50/70 p-3">

                        <div className="mb-2 flex items-center gap-2">

                          <MessageSquareText
                            size={15}
                            className="text-[#EA580C]"
                          />

                          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                            Customer Message
                          </p>

                        </div>

                        <p className="break-words text-sm leading-relaxed text-stone-700">
                          {call.data.note || "Customer needs assistance."}
                        </p>

                      </div>

                    </div>

                  </article>
                );
              })}

            </div>

          )}

        </section>

      </div>

    </main>
  );
}

import { Clock3, CalendarDays, MessageSquareText, Utensils } from "lucide-react";
import useWaiterDashboardData from "../../../hook/useWaiterDashboardData.js";

export default function WaiterCalls() {
  const { waiterCalls } = useWaiterDashboardData();

  return (
    <section className="mt-4 p-4">
      {/* Section Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-stone-800 sm:text-xl">
            Waiter Calls
          </h3>
          <p className="text-[14px] text-stone-500">
            Customer requests for waiter.
          </p>
        </div>

        <span className="flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5 text-sm font-semibold text-orange-700">
          <span className="h-2 w-2 rounded-full bg-orange-500" />
          {waiterCalls.length} {waiterCalls.length === 1 ? "Call" : "Calls"}
        </span>
      </div>

      {/* Empty State */}
      {waiterCalls.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-400">
            <MessageSquareText size={23} />
          </div>

          <h4 className="font-semibold text-stone-700">No waiter calls yet</h4>

          <p className="mt-1 text-sm text-stone-500">
            New customer requests will appear here.
          </p>
        </div>
      ) : (
        /* Responsive Call Cards */
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {waiterCalls.map((call) => {
            const calledAt = new Date(call.data.called_at);

            const validDate = !Number.isNaN(calledAt.getTime());

            return (
              <article
                key={call.id}
                className="group rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition-all duration-200 hover:border-orange-200 hover:shadow-md sm:p-5"
              >
                {/* Card Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                      <Utensils size={21} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-medium uppercase tracking-wide text-stone-400">
                        Customer request
                      </p>

                      <h4 className="mt-0.5 truncate text-base font-bold text-stone-800">
                        Table {call.data.table_number ?? "N/A"}
                      </h4>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                    New
                  </span>
                </div>

                {/* Date and Time */}
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 border-t border-stone-100 pt-3">
                  <span className="flex items-center gap-1.5 text-xs text-stone-500">
                    <CalendarDays size={14} />
                    {validDate
                      ? calledAt.toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "Date unavailable"}
                  </span>

                  <span className="flex items-center gap-1.5 text-xs text-stone-500">
                    <Clock3 size={14} />
                    {validDate
                      ? calledAt.toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })
                      : "Time unavailable"}
                  </span>
                </div>

                {/* Customer Note */}
                <div className="mt-2 rounded-xl bg-stone-50 p-2">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-stone-400">
                    Message
                  </p>

                  <p className="break-words text-sm leading-relaxed text-stone-700">
                    {call.data.note || "Customer needs assistance."}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

import { XCircle } from "lucide-react";

export default function OrderCancleModal({
  closeCancelModal,
  order_id,
  error,
  handleCancelOrder,
  isCancelling,
}) {
  return (
    <div
      className="
            fixed inset-0 z-50 flex items-center justify-center
            bg-stone-950/40 p-4 backdrop-blur-sm
          "
      onClick={closeCancelModal}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`cancel-order-title-${order_id}`}
        aria-describedby={`cancel-order-description-${order_id}`}
        className="
              w-full max-w-sm rounded-2xl
              border border-stone-200 bg-white
              p-5 shadow-2xl shadow-stone-900/10
              sm:p-6
            "
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <XCircle size={23} />
          </div>

          <div>
            <h2
              id={`cancel-order-title-${order_id}`}
              className="text-base font-bold text-stone-900"
            >
              Cancel this order?
            </h2>

            <p className="mt-0.5 text-xs text-stone-500">
              Order #{order_id.slice(0, 8).toUpperCase()}
            </p>
          </div>
        </div>

        <p
          id={`cancel-order-description-${order_id}`}
          className="text-sm leading-6 text-stone-600"
        >
          Are you sure you want to cancel this order? This action cannot be
          undone.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600"
          >
            {error}
          </p>
        )}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={closeCancelModal}
            disabled={isCancelling}
            className="
                  flex-1 rounded-xl border border-stone-200
                  bg-white px-4 py-2.5 text-sm font-semibold
                  text-stone-700 transition-colors hover:bg-stone-50
                  disabled:cursor-not-allowed disabled:opacity-60
                "
          >
            Keep Order
          </button>

          <button
            type="button"
            onClick={handleCancelOrder}
            disabled={isCancelling}
            className="
                  flex-1 rounded-xl bg-red-600 px-4 py-2.5
                  text-sm font-semibold text-white
                  shadow-sm transition-all duration-200
                  hover:bg-red-700
                  disabled:cursor-not-allowed disabled:opacity-60
                "
          >
            {isCancelling ? "Cancelling..." : "Yes, Cancel"}
          </button>
        </div>
      </div>
    </div>
  );
}

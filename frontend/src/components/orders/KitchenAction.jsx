import { Check } from "lucide-react";

export default function KitchenAction({
  handleAcceptOrder,
  isAccepting,
  error,
}) {
  return (
    <div className="mt-4 border-t border-stone-100 pt-3">
      <button
        type="button"
        onClick={handleAcceptOrder}
        disabled={isAccepting}
        className="
                flex w-full items-center justify-center gap-2
                rounded-xl bg-[#EA580C] px-4 py-3
                text-sm font-semibold text-white
                transition-colors hover:bg-orange-700
                disabled:cursor-not-allowed disabled:opacity-60
              "
      >
        {isAccepting ? (
          "Accepting Order..."
        ) : (
          <>
            <Check size={17} />
            Accept Order
          </>
        )}
      </button>

      {error && (
        <p role="alert" className="mt-2 text-center text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

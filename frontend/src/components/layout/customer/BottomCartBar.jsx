import { useNavigate } from "react-router-dom";
import { ShoppingCart, ArrowRight } from "lucide-react";
import { useCart } from "../../../context/CartContext.jsx";

export default function BottomCartBar() {
  const navigate = useNavigate();
  const { cartCount, cartTotal } = useCart();

  if (cartCount === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[#E96512] bg-gradient-to-r from-[#FB923C] via-[#F97316] to-[#EA580C] text-white px-3 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] text-white shadow-[0_-6px_24px_rgba(0,0,0,0.12)] sm:px-6">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        {/* Cart summary */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/20 sm:h-12 sm:w-12">
            <ShoppingCart size={23} strokeWidth={2} />

            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-orange-500 bg-white px-1 text-[10px] font-bold text-orange-600">
              {cartCount}
            </span>
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-wide text-white/80 sm:text-xs">
              Total Amount
            </p>

            <p className="truncate text-lg font-bold leading-tight sm:text-xl">
              ₹{cartTotal.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        {/* View cart button */}
        <button
          type="button"
          onClick={() => navigate("/cart")}
          className="flex shrink-0 items-center justify-center gap-2 rounded-full bg-white/20 px-4 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white/30 active:scale-[0.97] sm:px-6"
        >
          View Cart
          <ArrowRight size={18} strokeWidth={2.2} />
        </button>
      </div>
    </div>
  );
}

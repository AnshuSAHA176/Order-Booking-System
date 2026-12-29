
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Trash2 } from "lucide-react";

import { useCart } from "../../context/CartContext.jsx";
import CartItem from "./components/cart/CartItem.jsx";
import EmptyCart from "./components/cart/EmptyCart.jsx";
import usePlaceOrder from "../../hook/usePlaceOrder.js";

export default function CartPage() {
  const [searchParams] = useSearchParams();

  const tableId = searchParams.get("table_id");

  const {
    cartItems,
    cartTotal,
    cartCount,
    orderItems,
    clearCart,
  } = useCart();

  const handleOrderSuccess = (data) => {
    clearCart();

    console.log("Order placed successfully:", data);

    // TODO: Navigate to your order confirmation page.
  };

  const {
    placeOrder,
    isPlacingOrder,
    error,
  } = usePlaceOrder({
    tableId,
    items: orderItems,
    onSuccess: handleOrderSuccess,
  });

  if (cartItems.length === 0) {
    return <EmptyCart />;
  }

  return (
    <section className="min-h-screen bg-[#F1F4EC] px-5 py-5 sm:px-6">
      <div className="mx-auto w-full max-w-[340px]">

        {/* Header */}
        <header className="mb-4 grid grid-cols-[36px_1fr_36px] items-center">

          {/* Back Button */}
          <Link
            to="/menu"
            aria-label="Continue shopping"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-stone-600 transition-colors hover:bg-orange-50 hover:text-orange-600"
          >
            <ArrowLeft size={16} strokeWidth={2} />
          </Link>

          {/* Cart Title */}
          <div className="text-center">
            <h1 className="text-[18px] font-semibold leading-4 text-stone-800">
              Cart
            </h1>

            <p className="mt-1 text-[10px] leading-3 text-stone-400">
              {cartCount} {cartCount === 1 ? "item" : "items"}
            </p>
          </div>

          {/* Clear Cart */}
          <button
            type="button"
            onClick={clearCart}
            aria-label="Clear cart"
            className="ml-auto flex h-8 w-8 items-center justify-center rounded-full bg-white text-stone-500 transition-colors hover:bg-red-50 hover:text-red-500"
          >
            <Trash2 size={15} strokeWidth={1.8} />
          </button>

        </header>

        {/* Cart Items */}
        <div className="space-y-2">
          {cartItems.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}
        </div>

        {/* Order Total */}
        <div className="mt-8 flex items-center justify-between border-t border-stone-200/70 pt-3">

          <span className="text-[16px] font-medium text-stone-600">
            Total
          </span>

          <span className="text-[18px] font-bold text-stone-800">
            ₹{cartTotal.toLocaleString("en-IN")}
          </span>

        </div>

        {/* Place Order */}
        <button
          type="button"
          onClick={placeOrder}
          disabled={isPlacingOrder || !tableId}
          className="mt-3 flex h-10 w-full items-center justify-center rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-4 text-[12px] font-semibold text-white shadow-[0_3px_10px_rgba(234,88,12,0.16)] transition-all duration-200 hover:from-orange-600 hover:to-orange-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPlacingOrder ? "Placing Order..." : "Place Order"}
        </button>

        {/* Order Error */}
        {error && (
          <p className="mt-2 text-center text-[11px] text-red-600">
            {error}
          </p>
        )}

        {/* Invalid Table */}
        {!tableId && (
          <p className="mt-2 text-center text-[11px] text-red-600">
            Invalid table. Please scan the restaurant QR code again.
          </p>
        )}

      </div>
    </section>
  );
}

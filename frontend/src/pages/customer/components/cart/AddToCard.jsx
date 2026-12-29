import { Plus, Minus } from "lucide-react";
import { useCart } from "../../../../context/CartContext.jsx";
import { flyToCart } from "../../../../hook/flyToCart.js";

export default function AddToCart({ item }) {
  const { cartItems, addToCart, increaseQuantity, decreaseQuantity } =
    useCart();

  const cartItem = cartItems.find((cartItem) => cartItem.id === item.id);

  const quantity = cartItem?.quantity ?? 0;

  const buttonStyles =
    "flex w-full h-8 items-center justify-center rounded-full border border-[#C2410C] px-3 text-xs font-bold shadow-sm transition-all duration-200 active:scale-[0.98] sm:h-9 sm:text-sm";

  if (item.is_available !== true) {
    return (
      <button
        type="button"
        disabled
        className={`${buttonStyles} cursor-not-allowed border-gray-300 bg-gray-100 text-gray-400 shadow-none`}
      >
        UNAVAILABLE
      </button>
    );
  }

  if (quantity === 0) {
    return (
      <button
        type="button"
        onClick={(event) => {
          addToCart(item);

          flyToCart(event.currentTarget, item.image_url);
        }}
        className={`${buttonStyles} bg-gradient-to-r from-[#FB923C] via-[#F97316] to-[#EA580C] text-white hover:brightness-105`}
      >
        ADD
      </button>
    );
  }

  return (
    <div
      className={`${buttonStyles} justify-between gap-0 bg-white text-[#EA580C]`}
    >
      <button
        type="button"
        onClick={() => decreaseQuantity(item.id)}
        aria-label="Decrease quantity"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-orange-50 active:scale-90"
      >
        <Minus size={14} strokeWidth={2.5} />
      </button>

      <span className="min-w-[14px] text-center text-xs font-bold tabular-nums">
        {quantity}
      </span>

      <button
        type="button"
        onClick={(event) => {
          increaseQuantity(item.id);

          flyToCart(event.currentTarget, item.image_url);
        }}
        disabled={quantity >= 20}
        aria-label="Increase quantity"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full hover:bg-orange-50 active:scale-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Plus size={14} strokeWidth={2.5} />
      </button>
    </div>
  );
}

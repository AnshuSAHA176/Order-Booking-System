import { Plus, Minus, Trash2 } from "lucide-react";
import { useCart } from "../../../../context/CartContext.jsx";

export default function CartItem({ item }) {
  const {
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
  } = useCart();

  const itemTotal = item.price * item.quantity;

  const formatPrice = (price) =>
    `₹${price.toLocaleString("en-IN")}`;

  return (
    <article className="flex gap-3 rounded-2xl border border-stone-100 bg-white p-3 shadow-sm sm:gap-4 sm:p-4">
      {/* Food image */}
      <img
        src={item.image_url}
        alt={item.name}
        className="h-20 w-20 shrink-0 rounded-xl object-cover sm:h-28 sm:w-28"
      />

      {/* Food details */}
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-stone-800 sm:text-base">
              {item.name}
            </h3>

            <p className="mt-1 text-xs text-stone-500">
              {formatPrice(item.price)} / item
            </p>
          </div>

          <button
            type="button"
            onClick={() => removeFromCart(item.id)}
            aria-label={`Remove ${item.name} from cart`}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-stone-400 transition-colors hover:bg-red-50 hover:text-red-500"
          >
            <Trash2 size={17} />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          {/* Item subtotal */}
          <p className="text-sm font-bold text-stone-900 sm:text-base">
            {formatPrice(itemTotal)}
          </p>
          
          {/* Quantity controls */}
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-100 bg-orange-50">
            <button
              type="button"
              onClick={() => decreaseQuantity(item.id)}
              aria-label={`Decrease ${item.name} quantity`}
              className="flex h-7 w-7 items-center justify-center rounded-full text-orange-600 transition-colors hover:bg-orange-100 active:scale-90"
            >
              <Minus size={15} strokeWidth={2.5} />
            </button>

            <span className="min-w-4 text-center text-sm font-bold text-stone-800 tabular-nums">
              {item.quantity}
            </span>

            <button
              type="button"
              onClick={() => increaseQuantity(item.id)}
              aria-label={`Increase ${item.name} quantity`}
              className="flex h-7 w-7 items-center justify-center rounded-full text-orange-600 transition-colors hover:bg-orange-100 active:scale-90"
            >
              <Plus size={15} strokeWidth={2.5} />
            </button>
          </div>

        </div>
      </div>
    </article>
  );
}
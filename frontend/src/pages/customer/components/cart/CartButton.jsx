import { ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../../../context/CartContext.jsx";

import { useEffect, useState } from "react";

export default function CartButton() {
  const { cartCount } = useCart();
  const [isPopping, setIsPopping] = useState(false);

  useEffect(() => {
    if (cartCount === 0) return;

    setIsPopping(true);

    const timeout = setTimeout(() => {
      setIsPopping(false);
    }, 300);

    return () => clearTimeout(timeout);
  }, [cartCount]);

  return (
    <Link
      to="/cart"
      data-cart-target
      aria-label={`Shopping cart, ${cartCount} items`}
      className="relative flex h-10 w-10 items-center justify-center rounded-full text-stone-700 transition-colors hover:bg-orange-50 hover:text-orange-600"
    >
      <ShoppingCart
        size={22}
        strokeWidth={1.8}
        className={"transition-transform duration-200"}
      />

      {cartCount > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-[#EA580C] px-1 text-[10px] font-bold text-white">
          {cartCount > 99 ? "99+" : cartCount}
        </span>
      )}
    </Link>
  );
}
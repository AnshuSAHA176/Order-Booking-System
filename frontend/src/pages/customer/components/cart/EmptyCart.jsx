
import { ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";

export default function EmptyCart() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F1F4EC] px-4 text-center">

      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
        <ShoppingBag size={30} className="text-orange-500" />
      </div>

      <h2 className="mt-4 text-lg font-bold text-stone-800">
        Your cart is empty
      </h2>

      <p className="mt-2 max-w-xs text-xs leading-5 text-stone-500">
        Looks like you haven't added anything to your cart yet. Explore our menu
        and find something delicious!
      </p>

      <Link
        to="/menu"
        className="mt-5 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:brightness-105 active:scale-95"
      >
        Explore Menu
      </Link>

    </div>
  );
}

import { Info, Plus } from "lucide-react";
import AddToCart from "../cart/AddToCard";

export default function FoodCardFeatured({ item, onShowDetails }) {
  const price = Number(item.price) || 0;

  // Calculate original price for a genuine 10% discount.
  const originalPrice = Math.round(price / 0.9);
  const savings = originalPrice - price;

  const isVeg = item.veg_nonveg?.toLowerCase() === "veg";

  return (
    <article className="group flex w-full min-w-0 flex-col gap-3 overflow-hidden rounded-2xl border border-[#F0E9E1] bg-white p-3 shadow-[0_1px_4px_rgba(120,80,40,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#F5DCC7] hover:shadow-[0_4px_12px_rgba(120,80,40,0.07)] sm:gap-4 sm:p-4">
      {/* Food Image */}
      <div
        data-food-image-id={String(item.id)}
        data-flip-id={`food-image-${item.id}`}
        className="relative aspect-[1.4/1] w-full shrink-0 overflow-hidden rounded-xl bg-[#F3E9DF]"
      >
        <img
          src={item.image_url}
          alt={item.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />

        {/* Discount */}
        <span className="absolute right-2 top-2 rounded-md bg-[#EF4444] px-1.5 py-0.5 text-[10px] font-bold text-white sm:text-xs">
          10% off
        </span>

        {/* Veg / Non-Veg */}
        <div className="absolute bottom-2 left-2 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-sm">
          <span
            className={`flex h-4 w-4 items-center justify-center rounded-sm border ${
              isVeg ? "border-green-600" : "border-red-600"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isVeg ? "bg-green-600" : "bg-red-600"
              }`}
            />
          </span>
        </div>
      </div>

      {/* Food Content */}
      <div className="flex flex-1 flex-col  ">
        {/* Food Name */}
        <h3 className="truncate text-[13.2px]  font-semibold leading-5 tracking-tight text-[#292524] sm:text-base lg:text-base">
          {item.name}
        </h3>

        {/* Price */}
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-base font-bold leading-none tracking-tight text-[#171717] sm:text-xl">
            ₹{price}
          </span>

          <span className="text-xs text-gray-400 line-through sm:text-sm">
            ₹{originalPrice}
          </span>
        </div>

        {/* Offer Badges */}
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-[#EF4444] px-1.5 py-0.5 text-[9px] font-semibold text-white sm:text-xs">
            10% off
          </span>

          <span className="rounded-full bg-[#16A34A] px-1.5 py-0.5 text-[9px] font-semibold text-white sm:text-xs">
            Save ₹{savings}
          </span>
        </div>

        {/* Add Button */}
        <div className="mt-1.5 w-full">
          <AddToCart item={item} />
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 border-t border-[#E9DED3]">
          <button
            type="button"
            onClick={() => onShowDetails(item)}
            aria-label={`View details about ${item.name}`}
            className="
      inline-flex shrink-0
      items-center justify-center
      rounded-full border border-[#E8D5BD]
      bg-white/70 text-[#B45320]
      transition-all duration-300
      hover:border-orange-300 hover:bg-orange-50
      hover:shadow-sm active:scale-95
    "
          >
            <Info size={15} />
          </button>

          <p
            className="
      mt-1 min-w-0 text-[9px] font-semibold
      leading-3.5 text-[#57534E]
      sm:text-[10px] sm:leading-4
    "
          >
            Images are for illustrative purposes only
          </p>
        </div>
      </div>
    </article>
  );
}

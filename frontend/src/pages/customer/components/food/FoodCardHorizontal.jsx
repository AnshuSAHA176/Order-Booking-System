import { Info } from "lucide-react";
import AddToCart from "../cart/AddToCard";

export default function FoodCardHorizontal({ item, onShowDetails }) {
  const price = Number(item.price) || 0;
  const originalPrice = Math.round(price / 0.9);
  const savings = originalPrice - price;

  const isVeg = item.veg_nonveg?.toLowerCase() === "veg";

  return (
    <article className="group flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#F0E9E1] bg-white p-3 shadow-[0_1px_4px_rgba(120,80,40,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#F5DCC7] hover:shadow-[0_4px_12px_rgba(120,80,40,0.07)] sm:p-4">
      {/* Main Horizontal Content */}
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
        {/* Food Information */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Veg / Non-Veg */}
          <div className="mb-1 flex items-center">
            <span
              className={`flex h-3.5 w-3.5 items-center justify-center rounded-sm border ${
                isVeg ? "border-green-600" : "border-red-600"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isVeg ? "bg-green-600" : "bg-red-600"
                }`}
              />
            </span>
            {/* Food Name */}
            <h3 className="pl-2 line-clamp-2 text-[14.5px] font-semibold leading-4.5 tracking-tight text-[#292524] sm:text-sm sm:leading-5 lg:text-base">
              {item.name}
            </h3>
          </div>

          {/* Price */}
          <div className="mt-1.5 flex flex-wrap items-baseline gap-1.5">
            <span className="text-base font-bold leading-none text-[#171717] sm:text-xl lg:text-xl">
              ₹{price}
            </span>

            <span className="text-[10px] text-gray-400 line-through sm:text-xs">
              ₹{originalPrice}
            </span>
          </div>

          {/* Offer Badges */}
          <div className="mt-1.5 flex flex-wrap items-center gap-1">
            <span className="rounded-full bg-[#EF4444] px-2 py-0.5 text-[9px] font-semibold text-white sm:text-[10px]">
              10% Off
            </span>

            <span className="rounded-full bg-[#16A34A] px-2 py-0.5 text-[9px] font-semibold text-white sm:text-[10px]">
              Save ₹{savings}
            </span>
          </div>

          {/* More Details */}
          <button
            type="button"
            onClick={() => onShowDetails(item)}
            className="
                mt-2 inline-flex w-fit items-center gap-1.5
                rounded-full border border-[#E8D5BD]
                bg-white/70 px-2 py-1
                text-[10px] font-semibold text-[#B45320]
                transition-all duration-300
                hover:border-orange-300
                hover:bg-orange-50
                hover:shadow-sm
                active:scale-95
                sm:mt-2.5 sm:text-xs
              "
          >
            More Details
          </button>
        </div>

        {/* Food Image + ADD Button */}
        <div className="relative w-[34%] max-w-[115px] shrink-0 sm:w-[32%] sm:max-w-[145px]">
          {/* Image */}
          <div
            data-food-image-id={String(item.id)}
            data-flip-id={`food-image-${item.id}`}
            className="relative aspect-[1.15/1] w-full overflow-hidden rounded-lg bg-[#F3E9DF] sm:rounded-xl"
          >
            <img
              src={item.image_url}
              alt={item.name}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />

            {/* Discount */}
            <span className="absolute right-1 top-1 rounded-md bg-[#EF4444] px-1.5 py-0.5 text-[9px] font-bold text-white shadow-sm sm:right-1.5 sm:top-1.5 sm:text-[10px]">
              10% Off
            </span>
          </div>

          {/* ADD Button */}
          <AddToCart item={item} />
        </div>
      </div>

      {/* Footer */}
      <div className="mt-2 flex items-center gap-1.5 justify-between border-t border-[#E9DED3] px-2 pt-1.5 sm:mt-3.5 sm:pt-2">
        <Info size={12} />
        <p className="text-[10px] font-semibold leading-3 text-[#57534E] sm:text-[9px]">
          Images are for illustrative purposes only
        </p>
      </div>
    </article>
  );
}

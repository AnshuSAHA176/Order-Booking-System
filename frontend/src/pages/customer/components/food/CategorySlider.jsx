export default function CategorySlider({
  categories,
  foodType,
  selectedCategory,
  handleFoodTypeToggle,
  handleCategorySelect,
  categoryRef,
  veg,
  nonveg,
  veg_nonveg,
}) {
  return (
    <div className="flex items-center gap-3">
      {/* Food Type Filter */}
      <button
        type="button"
        onClick={handleFoodTypeToggle}
        aria-pressed={foodType !== "all"}
        aria-label={`Food filter: ${foodType}`}
        className="group flex w-16 shrink-0 flex-col items-center gap-2"
      >
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.08)] border transition-all duration-300 ${
            foodType !== "all"
              ? "border-orange-500"
              : "border-gray-100 group-hover:border-orange-200"
          }`}
        >
          <img
            src={
              foodType === "non-veg"
                ? nonveg
                : foodType === "veg"
                  ? veg
                  : veg_nonveg
            }
            alt="Food type"
            className="h-7 w-7 object-contain transition-transform duration-300 group-hover:scale-110"
          />
        </div>

        <span
          className={`text-center text-[10px] font-medium sm:text-xs ${
            foodType !== "all" ? "text-orange-600" : "text-gray-500"
          }`}
        >
          {foodType === "all"
            ? "All"
            : foodType === "non-veg"
              ? "Non-Veg"
              : "Veg"}
        </span>
      </button>

      {/* Category Slider */}
      <div
        ref={categoryRef}
        className="flex min-w-0 flex-1 items-start gap-2 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4"
      >
        {categories.map((category) => {
          const categoryValue = category.value || category.name;
          const isSelected = selectedCategory === categoryValue;

          return (
            <button
              key={categoryValue}
              type="button"
              onClick={() => handleCategorySelect(category)}
              aria-pressed={isSelected}
              className="group flex w-16 shrink-0 flex-col items-center gap-2"
            >
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center
                overflow-hidden rounded-full bg-white
                border shadow-[0_2px_8px_rgba(0,0,0,0.08)]
                transition-all duration-300 ${
                isSelected
                  ? "border-orange-500"
                  : "border-gray-100 group-hover:border-orange-200"
              }`}
              >
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="h-9 w-9 object-contain
                  transition-transform duration-300
                  group-hover:scale-105"
                />
              </div>

              <span
                className={`w-full text-center text-[10px] font-semibold sm:text-xs ${
                  isSelected
                    ? "text-orange-600"
                    : "text-gray-500 group-hover:text-gray-900"
                }`}
              >
                {category.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

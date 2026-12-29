export default function MenuHeader({
  selectedCategory,
  selectedCategoryName,
  handleViewAll,
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3 sm:mb-6">
      <div>
        <h2 className="text-lg font-extrabold text-gray-900 sm:text-2xl lg:text-3xl">
          {selectedCategory === "All" ? "Our Menu" : selectedCategoryName}
        </h2>

        <p className="mt-1 text-[11px] text-gray-500 sm:text-sm">
          Explore our delicious food
        </p>
      </div>

      {selectedCategory !== "All" && (
        <button
          type="button"
          onClick={handleViewAll}
          className="shrink-0 text-xs font-semibold text-orange-600 hover:text-orange-700 sm:text-sm"
        >
          View All
        </button>
      )}
    </div>
  );
}

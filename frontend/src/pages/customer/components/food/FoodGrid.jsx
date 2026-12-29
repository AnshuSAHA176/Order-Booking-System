import FoodCardFeatured from "./FoodCardFeatured.jsx";
import FoodCardHorizontal from "./FoodCardHorizontal.jsx";

export default function FoodGrid({ foodItems, showFoodDetails }) {
  const featuredItems = foodItems.slice(0, 4);
  const remainingItems = foodItems.slice(4);
  return (
    <>
      <div
        className="
            mb-3 grid grid-cols-2 gap-3
            min-[768px]:grid-cols-3 min-[768px]:gap-4
            min-[961px]:grid-cols-4 min-[961px]:gap-4
        "
      >
        {featuredItems.map((item) => (
          <FoodCardFeatured
            key={item.id}
            item={item}
            onShowDetails={showFoodDetails}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4 xl:gap-5">
        {remainingItems.map((item) => (
          <FoodCardHorizontal
            key={item.id}
            item={item}
            onShowDetails={showFoodDetails}
          />
        ))}
      </div>
    </>
  );
}

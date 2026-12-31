import { useEffect, useMemo, useRef, useState } from "react";

import { useMenu } from "../../../context/MenuContext.jsx";

import categories from "../../../config/categories.js";
import veg from "../../../assets/menu_categories/veg.png";
import nonveg from "../../../assets/menu_categories/nonveg.png";
import veg_nonveg from "../../../assets/menu_categories/veg_nonveg.png";
import RestaurantBanner from "../../../pages/customer/components/food/RestaurantBanner.jsx";
import MenuHeader from "../../../pages/customer/components/food/MenuHeader.jsx";
import MenuError from "../../../pages/customer/components/food/MenuError.jsx";
import FoodDetailsModal from "../../../pages/customer/components/food/FoodDetailsModal.jsx";
import FoodGrid from "../../../pages/customer/components/food/FoodGrid.jsx";
import CategorySlider from "../../../pages/customer/components/food/CategorySlider.jsx";
import CategoryEmptyState from "../../../pages/customer/components/food/CategoryEmptyState.jsx";
import MenuSkeleton from "../../../pages/customer/components/food/MenuSkeleton.jsx";
import EmptyMenu from "../../../pages/customer/components/food/EmptyMenu.jsx";

import { Flip } from "../../../hook/gsap.js";

export default function WaiterMenu() {
  const { menuData, isLoading, error, loadMenu } = useMenu();

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  const [foodType, setFoodType] = useState("all");

  const [selectedCategory, setSelectedCategory] = useState("All");

  const [selectedFood, setSelectedFood] = useState(null);
  const [flipState, setFlipState] = useState(null);

  const categoryRef = useRef(null);
  const menuRef = useRef(null);
  const sourceImageRef = useRef(null);

  // Toggle food type: All -> Non-Veg -> Veg -> All
  const handleFoodTypeToggle = () => {
    setFoodType((current) => {
      if (current === "all") return "non-veg";
      if (current === "non-veg") return "veg";

      return "all";
    });
  };

  // Handle category selection
  const handleCategorySelect = (category) => {
    setSelectedCategory(category.value || category.name);
    scrollToMenu();
  };

  // Scroll to menu section
  const scrollToMenu = () => {
    menuRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // Get selected category display name
  const selectedCategoryName =
    categories.find(
      (category) => (category.value || category.name) === selectedCategory,
    )?.name || selectedCategory;

  // Reset category selection
  const handleViewAll = () => {
    setSelectedCategory("All");
  };

  // Retry menu API request
  const handleRetry = async () => {
    try {
      await loadMenu();
    } catch {
      // Error is already stored in Context.
    }
  };

  const showFoodDetails = (item) => {
    const sourceImage = Array.from(
      document.querySelectorAll("[data-food-image-id]"),
    ).find((element) => element.dataset.foodImageId === String(item.id));

    if (!sourceImage) {
      setFlipState(null);
      setSelectedFood(item);
      return;
    }

    // Capture the original image position.
    const state = Flip.getState(sourceImage);

    // Store the clicked image reference.
    sourceImageRef.current = sourceImage;

    // Hide the original image.
    sourceImage.style.visibility = "hidden";

    // Open modal.
    setFlipState(state);
    setSelectedFood(item);
  };

  // Filter food items (useMemo() -> use beacuse it work with set of dependencies and it's performnace optimise)
  const filteredItems = useMemo(() => {
    if (selectedCategory === "All") {
      return menuData;
    }

    return menuData.filter(
      (item) =>
        item.category?.trim().toLowerCase() ===
        selectedCategory.trim().toLowerCase(),
    );
  }, [menuData, selectedCategory]);

  return (
    <main className="min-h-screen bg-[#F8F7F4] px-1 py-0.5 sm:px-6">
      {/* Restaurant Banner */}
      <section className="px-3 pt-3 sm:px-6 sm:pt-5 lg:px-8 lg:pt-6">
        <RestaurantBanner />
      </section>

      {/* Food Categories */}
      <section className="mx-auto mt-4 max-w-7xl px-3 sm:mt-8 sm:px-6 lg:mt-10 lg:px-8">
        <CategorySlider
          categories={categories}
          foodType={foodType}
          selectedCategory={selectedCategory}
          handleFoodTypeToggle={handleFoodTypeToggle}
          handleCategorySelect={handleCategorySelect}
          categoryRef={categoryRef}
          veg={veg}
          nonveg={nonveg}
          veg_nonveg={veg_nonveg}
        />
      </section>

      <section
        ref={menuRef}
        className="mx-auto max-w-7xl scroll-mt-5 px-3 py-2 sm:px-6 sm:py-8 lg:px-8 lg:py-10"
      >
        {/* Menu Heading */}
        <MenuHeader
          selectedCategory={selectedCategory}
          selectedCategoryName={selectedCategoryName}
          handleViewAll={handleViewAll}
        />

        {/* loading skeleton */}
        {isLoading ? (
          <MenuSkeleton count={8} />
        ) : error ? (
          <MenuError handleRetry={handleRetry} />
        ) : menuData.length === 0 ? (
          <EmptyMenu />
        ) : filteredItems.length === 0 ? (
          <CategoryEmptyState
            categoryName={selectedCategory}
            onViewAll={handleViewAll}
          />
        ) : (
          <FoodGrid
            foodItems={filteredItems}
            showFoodDetails={showFoodDetails}
          />
        )}

        {selectedFood && (
          <FoodDetailsModal
            item={selectedFood}
            flipState={flipState}
            onClose={() => {
              if (sourceImageRef.current) {
                sourceImageRef.current.style.visibility = "visible";
                sourceImageRef.current = null;
              }

              setSelectedFood(null);
              setFlipState(null);
            }}
          />
        )}
      </section>
    </main>
  );
}

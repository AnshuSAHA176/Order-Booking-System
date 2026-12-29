
import waiterImage from "../../../../assets/category-empty-waiter.png";
import { ArrowRight } from "lucide-react";

export default function CategoryEmptyState({
  categoryName,
  onViewAll,
}) {
  return (
    <section
      className="
        flex min-h-[55vh] w-full flex-col
        items-center justify-center
        px-4 py-10 text-center
        sm:min-h-[60vh] sm:px-6 sm:py-14
        lg:min-h-[65vh] lg:py-16
      "
    >
      {/* Waiter Illustration */}
      <div
        className="
          mb-5 flex w-full justify-center
          sm:mb-7
          lg:mb-8
        "
      >
        <img
          src={waiterImage}
          alt="A confused waiter holding an empty serving tray"
          loading="lazy"
          decoding="async"
          className="
            h-auto w-44 max-w-full object-contain
            sm:w-56
            md:w-60
            lg:w-64
            xl:w-72
          "
        />
      </div>

      {/* Message Content */}
      <div className="mx-auto w-full max-w-md lg:max-w-lg">

        <h3
          className="
            text-xl font-extrabold tracking-tight text-stone-800
            sm:text-2xl
            md:text-3xl
          "
        >
          Oops! No Items Found
        </h3>

        <p
          className="
            mt-3 text-sm leading-6 text-stone-500
            sm:mt-4 sm:text-base sm:leading-7
          "
        >
          Our waiter searched everywhere, but couldn't
          find anything in{" "}
          <span className="font-semibold text-orange-600">
            {categoryName}
          </span>.
        </p>

        <p
          className="
            mt-2 text-xs leading-6 text-stone-400
            sm:text-sm sm:leading-7
          "
        >
          Don't worry! There's plenty more delicious
          food waiting for you.
        </p>

      </div>

      {/* Explore Button */}
      <button
        type="button"
        onClick={onViewAll}
        className="
          mt-6 inline-flex items-center justify-center gap-2.5
          rounded-full
          bg-gradient-to-r from-orange-500 to-orange-600
          px-6 py-3 text-sm font-bold text-white
          shadow-md shadow-orange-200/60
          transition-all duration-200
          hover:-translate-y-0.5 hover:shadow-lg
          active:scale-95
          focus-visible:outline-none
          focus-visible:ring-2 focus-visible:ring-orange-500
          focus-visible:ring-offset-2
          sm:mt-8 sm:gap-3 sm:px-8 sm:py-3.5 sm:text-base
        "
      >
        Explore All Food
        <ArrowRight size={18} />
      </button>

    </section>
  );
}

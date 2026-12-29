import restaurantBanner from "../../../../assets/resturant_banner.png";
import logo from "../../../../assets/logo.png";

export default function RestaurantBanner() {
  return (
    <div
      className="relative mx-auto mt-1 flex h-26 max-w-7xl items-center overflow-hidden rounded-xl bg-cover bg-center px-3 py-2 sm:h-40 sm:rounded-2xl sm:px-6 sm:py-4 lg:h-48 lg:px-8"
      style={{
        backgroundImage: `url(${restaurantBanner})`,
      }}
    >
      {/* Background Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />

      {/* Banner Content */}
      <div className="relative z-10">
        {/* Restaurant Logo and Name */}
        <div className="mb-1.5 flex items-center gap-2 sm:mb-2.5 sm:gap-3">
          <img
            src={logo}
            alt="Foodland logo"
            className="h-7 w-7 rounded-md bg-white object-contain p-1 sm:h-10 sm:w-10 lg:h-12 lg:w-12"
          />

          <span className="text-xs font-bold text-white sm:text-base lg:text-lg">
            Foodland
          </span>
        </div>

        {/* Banner Heading */}
        <h1 className="text-base font-extrabold leading-tight text-white sm:text-2xl lg:text-3xl">
          Good Food. Good Vibes.
        </h1>

        <p className="mt-0.5 text-[10px] text-white/90 sm:mt-1 sm:text-sm lg:text-base">
          Fresh food. Great taste. Happy moments.
        </p>
      </div>
    </div>
  );
}

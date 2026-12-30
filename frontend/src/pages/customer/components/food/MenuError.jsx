
import { RefreshCw } from "lucide-react";
import waiterImage from "../../../../assets/waiter-sorry.png";

export default function MenuError({ handleRetry }) {
  return (
    <section className="
      flex w-full flex-col
      items-center justify-center
      px-4 py-5 text-center
      sm:py-7
      lg:py-8
    ">

      {/* Waiter Illustration */}
      <div className="mb-3 flex justify-center sm:mb-4">
        <img
          src={waiterImage}
          alt="Sorry, our waiter couldn't load the menu"
          loading="lazy"
          decoding="async"
          className="
            h-auto w-40 max-w-full object-contain
            sm:w-40
            md:w-44
            lg:w-48
          "
        />
      </div>

      {/* Error Message */}
      <div className="mx-auto w-full max-w-md">

        <h2 className="
          text-lg font-extrabold tracking-tight text-stone-800
          sm:text-xl
          md:text-2xl
        ">
          Oops! Our menu is taking a break.
        </h2>

        <p className="
          mt-2 text-xs leading-5 text-stone-500
          sm:text-sm sm:leading-6
        ">
          We're having trouble loading the menu right now.
          It looks like our waiter needs a little help.
        </p>

        <p className="
          mt-1 text-[11px] leading-5 text-stone-400
          sm:text-xs
        ">
          Please try again in a moment. We'll be ready to serve you!
        </p>

      </div>

      {/* Retry Button */}
      <button
        type="button"
        onClick={handleRetry}
        className="
          mt-4 inline-flex items-center justify-center gap-2
          rounded-full
          bg-gradient-to-r from-orange-500 to-orange-600
          px-5 py-2.5
          text-xs font-bold text-white
          shadow-md shadow-orange-200/50
          transition-all duration-200
          hover:-translate-y-0.5 hover:shadow-lg
          active:scale-95
          focus-visible:outline-none
          focus-visible:ring-2 focus-visible:ring-orange-500
          focus-visible:ring-offset-2
          sm:mt-5 sm:px-6 sm:py-3 sm:text-sm
        "
      >
        <RefreshCw size={15} />
        Try Again
      </button>

    </section>
  );
}

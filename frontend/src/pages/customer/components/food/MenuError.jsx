
import { RefreshCw } from "lucide-react";
import waiterImage from "../../../../assets/waiter-sorry.png";

export default function MenuError({ handleRetry }) {
  return (
    <section className="
      flex min-h-[65vh] w-full flex-col
      items-center justify-center
      px-4 py-10 text-center
      sm:px-6 sm:py-14
      lg:min-h-[70vh] lg:py-16
    ">

      {/* Waiter Illustration */}
      <div className="
        mb-5 flex w-full justify-center
        sm:mb-7
        lg:mb-8
      ">
        <img
          src={waiterImage}
          alt="Sorry, our waiter couldn't load the menu"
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

      {/* Error Message */}
      <div className="mx-auto w-full max-w-md lg:max-w-lg">

        <h2 className="
          text-xl font-extrabold tracking-tight text-stone-800
          sm:text-2xl
          md:text-3xl
          lg:text-3xl
        ">
          Oops! Our menu is taking a break.
        </h2>

        <p className="
          mt-3 text-sm leading-6 text-stone-500
          sm:mt-4 sm:text-base sm:leading-7
        ">
          We're having trouble loading the menu right now.
          It looks like our waiter needs a little help.
        </p>

        <p className="
          mt-2 text-xs leading-6 text-stone-400
          sm:text-sm
        ">
          Please try again in a moment. We'll be ready to serve you!
        </p>

      </div>

      {/* Retry Button */}
      <button
        type="button"
        onClick={handleRetry}
        className="
          mt-6 inline-flex items-center justify-center gap-2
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
          sm:mt-8 sm:px-8 sm:py-3.5 sm:text-base
        "
      >
        <RefreshCw size={17} />
        Try Again
      </button>

    </section>
  );
}

import { useLayoutEffect, useRef } from "react";
import { X } from "lucide-react";
import AddToCart from "../cart/AddToCard.jsx";
import { gsap, Flip } from "../../../../hook/gsap.js";

export default function FoodDetailsModal({ item, flipState, onClose }) {
  const overlayRef = useRef(null);
  const modalRef = useRef(null);
  const imageRef = useRef(null);
  const detailsRef = useRef(null);

  const isClosingRef = useRef(false);

  const isVeg = item.veg_nonveg?.toLowerCase() === "veg";

  // Pricing
  const price = Number(item.price) || 0;
  const originalPrice = Number(item.original_price) || price;
  const savings = Math.max(0, originalPrice - price);

  const discountPercentage =
    originalPrice > 0 ? Math.round((savings / originalPrice) * 100) : 0;

  // Modal and image animations

  useLayoutEffect(() => {
    const overlay = overlayRef.current;
    const modal = modalRef.current;
    const image = imageRef.current;
    const details = detailsRef.current;

    if (!overlay || !modal || !image || !details) return;

    const ctx = gsap.context(() => {
      // Initial states
      gsap.set(overlay, { autoAlpha: 0 });

      gsap.set(modal, {
        autoAlpha: 1,
        y: 14,
      });

      gsap.set(details, {
        autoAlpha: 0,
        y: 8,
      });

      const timeline = gsap.timeline();

      // 1. Background
      timeline.to(overlay, {
        autoAlpha: 1,
        duration: 0.18,
        ease: "power2.out",
      });

      // 2. Modal entrance
      timeline.to(
        modal,
        {
          y: 0,
          duration: 0.28,
          ease: "power2.out",
        },
        0,
      );

      // 3. Food image transition
      if (flipState) {
        timeline.add(
          Flip.from(flipState, {
            targets: image,
            duration: 0.58,
            ease: "power2.inOut",
            absolute: true,
          }),
          0,
        );
      } else {
        timeline.fromTo(
          image,
          {
            autoAlpha: 0,
            scale: 0.97,
          },
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.4,
            ease: "power2.out",
          },
          0,
        );
      }

      // 4. Text appears after image transition
      timeline.to(
        details,
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.27,
          ease: "power2.out",
        },
        0.58,
      );
    }, overlay);

    return () => ctx.revert();
  }, [flipState]);

  const handleClose = () => {
    if (isClosingRef.current) return;

    isClosingRef.current = true;

    const timeline = gsap.timeline({
      onComplete: onClose,
    });

    timeline
      .to(detailsRef.current, {
        autoAlpha: 0,
        y: 10,
        duration: 0.2,
        ease: "power2.in",
      })
      .to(
        modalRef.current,
        {
          autoAlpha: 0,
          y: 20,
          scale: 0.96,
          duration: 0.25,
          ease: "power2.in",
        },
        0.1,
      )
      .to(
        overlayRef.current,
        {
          autoAlpha: 0,
          duration: 0.25,
          ease: "power2.in",
        },
        0.1,
      );
  };

  return (
    <div
      ref={overlayRef}
      className="
        fixed inset-0 z-50
        flex items-center justify-center
        overflow-y-auto overscroll-contain
        bg-black/55
        p-2 backdrop-blur-sm
        sm:p-4
      "
      onClick={onClose}
    >
      {/* Modal */}
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="food-modal-title"
        className="
          relative my-auto
          max-h-[90dvh]
          w-full max-w-[300px]
          overflow-x-hidden overflow-y-auto
          overscroll-contain
          rounded-2xl
          border border-[#F0E9E1]
          bg-gradient-to-br from-[#FFFCF8] via-[#FFFEFC] to-white
          shadow-[0_4px_16px_rgba(120,80,40,0.08)]
          sm:max-h-[88dvh]
          sm:max-w-[350px]
          md:max-w-[360px]
          lg:max-w-[370px]
        "
        onClick={(event) => event.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close food details"
          className="
            absolute right-3 top-3 z-20
            flex h-8 w-8
            items-center justify-center
            rounded-full
            bg-white/95
            text-gray-800
            shadow-md
            transition-colors duration-200
            hover:bg-gray-100
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-orange-500
          "
        >
          <X size={18} />
        </button>

        {/* Food Image */}
        <div
          ref={imageRef}
          data-flip-id={`food-image-${item.id}`}
          className="
            relative h-[145px] w-full
            min-[480px]:h-[160px]
            sm:h-[175px]
            md:h-[185px]
          "
        >
          <img
            src={item.image_url}
            alt={item.name}
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover"
          />

          {/* Veg / Non-Veg Indicator */}
          <div
            className="
              absolute bottom-3 left-3
              flex h-7 w-7
              items-center justify-center
              rounded-full bg-white
              shadow
            "
          >
            <span
              className={`
                flex h-5 w-5
                items-center justify-center
                rounded-sm border-2
                ${isVeg ? "border-green-600" : "border-red-600"}
              `}
            >
              <span
                className={`
                  h-2 w-2 rounded-full
                  ${isVeg ? "bg-green-600" : "bg-red-600"}
                `}
              />
            </span>
          </div>

          {/* Discount Badge */}
          {discountPercentage > 0 && (
            <span
              className="
                absolute right-3 top-3
                rounded-md bg-red-500
                px-2.5 py-1
                text-[11px] font-bold
                text-white shadow-sm
              "
            >
              {discountPercentage}% OFF
            </span>
          )}
        </div>

        {/* Food Details */}
        <div ref={detailsRef} className="p-3.5 sm:p-4">
          <h2
            id="food-modal-title"
            className="
              text-lg font-extrabold
              leading-tight text-gray-900
              sm:text-xl
            "
          >
            {item.name}
          </h2>

          {/* Description */}
          <p className="mt-1.5 text-xs leading-5 text-gray-500 sm:text-sm">
            {item.description || "Enjoy this delicious item from our menu."}
          </p>

          {/* Price */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xl font-extrabold text-gray-900">
              ₹{price}
            </span>

            {savings > 0 && (
              <>
                <span className="text-sm text-gray-400 line-through">
                  ₹{originalPrice}
                </span>

                <span
                  className="
                    rounded-full bg-green-50
                    px-2.5 py-1
                    text-[10px] font-bold text-green-700
                  "
                >
                  Save ₹{savings}
                </span>
              </>
            )}
          </div>

          {/* Availability */}
          <p
            className={`
              mt-2.5 text-xs font-semibold
              ${item.is_available ? "text-green-700" : "text-red-600"}
            `}
          >
            {item.is_available ? "● Available" : "● Currently unavailable"}
          </p>

          {/* Add to Cart */}
          <AddToCart item={item} />

          {/* Footer */}
          <p
            className="
              mt-3.5 border-t border-gray-100
              pt-2.5 text-center
              text-[9px] text-gray-400
              sm:text-[10px]
            "
          >
            Images are for illustrative purposes only
          </p>
        </div>
      </div>
    </div>
  );
}

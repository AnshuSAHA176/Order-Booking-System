
export default function MenuSkeleton() {
  return (
    <div className="min-h-screen w-full animate-pulse bg-white">

      {/* Navbar Skeleton */}
      <header className="sticky top-0 z-30 border-b border-stone-100 bg-white px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between">

          <div className="flex flex-col gap-1">
            <div className="h-7 w-16 rounded-md bg-stone-200" />
            <div className="h-1.5 w-12 rounded-full bg-stone-100" />
          </div>

          <div className="flex items-center gap-5 sm:gap-7">
            <div className="h-6 w-6 rounded-full bg-stone-200" />
            <div className="h-6 w-6 rounded-md bg-stone-200" />
            <div className="h-9 w-9 rounded-full bg-stone-200" />
          </div>

        </div>
      </header>

      <main className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-7">

        {/* Restaurant Banner */}
        <div className="
          mb-6 h-28 w-full rounded-2xl bg-stone-200
          sm:mb-8 sm:h-40
          lg:h-48
        ">
          <div className="flex h-full flex-col justify-end gap-2 p-4 sm:p-6">
            <div className="h-3 w-24 rounded-full bg-stone-300 sm:w-32" />
            <div className="h-5 w-3/4 max-w-sm rounded-full bg-stone-300 sm:h-7" />
            <div className="h-3 w-1/2 max-w-xs rounded-full bg-stone-300" />
          </div>
        </div>

        {/* Category Skeleton */}
        <div className="
          mb-7 flex gap-5 overflow-hidden
          sm:mb-9 sm:gap-7
        ">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex min-w-[65px] flex-col items-center gap-2 sm:min-w-[76px]"
            >
              <div className="
                h-14 w-14 rounded-full bg-stone-200
                sm:h-[68px] sm:w-[68px]
              " />

              <div className="h-2.5 w-12 rounded-full bg-stone-200" />
            </div>
          ))}
        </div>

        {/* Menu Heading */}
        <div className="mb-5 space-y-2.5 sm:mb-7">
          <div className="h-5 w-32 rounded-full bg-stone-200 sm:h-6 sm:w-40" />
          <div className="h-3 w-44 rounded-full bg-stone-100 sm:w-56" />
        </div>

        {/* Food Cards Grid */}
        <div className="
          grid grid-cols-2 gap-3
          min-[768px]:grid-cols-3 min-[768px]:gap-4
          min-[961px]:grid-cols-4
        ">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="
                overflow-hidden rounded-2xl border border-stone-100
                bg-white p-2.5 shadow-sm
                sm:p-3
              "
            >
              {/* Food Image */}
              <div className="
                relative aspect-[1.35/1] w-full
                rounded-xl bg-stone-200
              ">
                <div className="
                  absolute right-2 top-2
                  h-6 w-14 rounded-full bg-stone-300
                " />

                <div className="
                  absolute bottom-2 left-2
                  h-6 w-6 rounded-full bg-stone-300
                " />
              </div>

              {/* Food Name */}
              <div className="mt-3 h-3.5 w-4/5 rounded-full bg-stone-200" />

              {/* Price */}
              <div className="mt-2.5 flex items-center gap-2">
                <div className="h-4 w-12 rounded-full bg-stone-200" />
                <div className="h-3 w-10 rounded-full bg-stone-100" />
              </div>

              {/* Discount Labels */}
              <div className="mt-2.5 flex gap-2">
                <div className="h-5 w-14 rounded-full bg-stone-200" />
                <div className="h-5 w-16 rounded-full bg-stone-100" />
              </div>

              {/* Add Button */}
              <div className="
                mt-3 h-9 w-full rounded-full bg-stone-200
                sm:h-10
              " />

              {/* Footer */}
              <div className="mt-2.5 border-t border-stone-100 pt-2">
                <div className="h-2 w-4/5 rounded-full bg-stone-100" />
                <div className="mt-1.5 h-2 w-3/5 rounded-full bg-stone-100" />
              </div>
            </div>
          ))}
        </div>

      </main>
    </div>
  );
}

import { useState, useRef, useEffect } from "react";
import { Search, Sun, Moon, X } from "lucide-react";
import logo from "../../../assets/logo.png";
import CartButton from "../../../pages/customer/components/cart/CartButton.jsx";
import { Link } from "react-router-dom";

export default function WaiterNavbar() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  const closeSearch = () => {
    setSearchOpen(false);
    setSearch("");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    console.log("Search:", search);
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      <nav className="relative mx-auto flex h-[60px] max-w-6xl items-center justify-between border border-stone-200 bg-white px-3 shadow-sm sm:px-5">
        {/* LOGO: Hidden on mobile while searching */}
        <Link
          to={"/waiter/dashboard"}
          className={`
          flex shrink-0 items-center gap-2
          transition-all duration-300
          ${searchOpen ? "hidden md:flex" : "flex"}
        `}
        >
          <img
            src={logo}
            alt="Foodland logo"
            className="h-12 w-12 object-contain sm:h-12 sm:w-12"
          />

          <span
            className="
              bg-gradient-to-r
              from-[#FB923C] via-[#F97316] to-[#C2410C]
              bg-clip-text
              text-transparent
              text-xl font-extrabold
              tracking-tight
              sm:text-3xl
            "
          >
            Foodland
          </span>
        </Link>

        {/* DESKTOP SEARCH */}
        <div
          className={`hidden md:flex items-center overflow-hidden transition-all duration-500 ease-in-out ${
            searchOpen
              ? "mx-5 max-w-[500px] flex-1 opacity-100"
              : "mx-0 w-0 max-w-0 opacity-0"
          }`}
        >
          <form
            onSubmit={handleSearch}
            className="flex w-full items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 px-4"
          >
            <Search size={20} className="shrink-0 text-orange-600" />
            <input
              ref={inputRef}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Find your next tasty bite 😋"
              className="w-full bg-transparent py-3 text-sm outline-none"
            />
            <button type="button" onClick={closeSearch}>
              <X size={19} className="text-stone-500" />
            </button>
          </form>
        </div>

        {/* RIGHT ACTIONS */}
        <div
          className={`flex shrink-0 items-center gap-1.5 transition-all duration-300 sm:gap-3 ${
            searchOpen ? "hidden md:flex" : "flex"
          }`}
        >
          <button
            onClick={() => setSearchOpen(true)}
            aria-label="Open search"
            className="flex h-10 w-10 items-center justify-center rounded-full text-stone-700 transition hover:bg-orange-50 hover:text-orange-600"
          >
            <Search size={22} />
          </button>

          <CartButton />

          <button
            onClick={() => setDarkMode((prev) => !prev)}
            aria-label="Toggle theme"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-stone-700 transition hover:text-orange-600"
          >
            {darkMode ? <Sun size={21} /> : <Moon size={21} />}
          </button>
        </div>

        {/* MOBILE FULL-WIDTH SEARCH */}
        <div
          className={`absolute inset-0 z-20 flex items-center gap-2 rounded-2xl bg-white px-3 transition-all duration-300 ease-in-out md:hidden ${
            searchOpen
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-2 opacity-0"
          }`}
        >
          <Search size={22} className="shrink-0 text-orange-600" />

          <form onSubmit={handleSearch} className="min-w-0 flex-1">
            <input
              ref={inputRef}
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Find your next tasty bite 😋"
              className="w-full bg-transparent py-3 text-sm outline-none"
            />
          </form>

          <button
            onClick={closeSearch}
            aria-label="Close search"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stone-100 text-stone-600"
          >
            <X size={19} />
          </button>
        </div>
      </nav>
    </header>
  );
}

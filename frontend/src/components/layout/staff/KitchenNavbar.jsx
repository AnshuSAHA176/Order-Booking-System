import { useState} from "react";
import {  Sun, Moon } from "lucide-react";
import logo from "../../../assets/logo.png";
import { Link } from "react-router-dom";

export default function KitchenNavbar() {
  const [darkMode, setDarkMode] = useState(false);


  return (
    <header className="sticky top-0 z-50 w-full">
      <nav className="relative mx-auto flex h-[60px] max-w-6xl items-center justify-between border border-stone-200 bg-white px-3 shadow-sm sm:px-5">
        {/* LOGO: Hidden on mobile while searching */}
        <Link
          to={"/kitchen/dashboard"}
          className={`
          flex shrink-0 items-center gap-2
          transition-all duration-300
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

        {/* RIGHT ACTIONS */}
        <div
          className="flex shrink-0 items-center gap-1.5 transition-all duration-300 sm:gap-3"
        >
          <button
            onClick={() => setDarkMode((prev) => !prev)}
            aria-label="Toggle theme"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-stone-700 transition hover:text-orange-600"
          >
            {darkMode ? <Sun size={21} /> : <Moon size={21} />}
          </button>
        </div>
      </nav>
    </header>
  );
}

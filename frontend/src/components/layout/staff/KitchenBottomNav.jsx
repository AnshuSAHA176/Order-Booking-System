
import { NavLink, useNavigate } from "react-router-dom";
import { Home, LogOut } from "lucide-react";
import { useAuth } from "../../../context/AuthContext.jsx";
import logo from "../../../assets/logo.png";

export default function KitchenBottomNav() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <nav
      className="
        group fixed left-0 top-0 z-50 hidden
        h-screen w-[76px] overflow-hidden
        border-r border-stone-200 bg-white
        px-2 py-6
        transition-[width] duration-300 ease-in-out
        hover:w-[220px]
        hover:shadow-xl
        md:block
      "
    >
      <div className="flex h-full flex-col items-stretch gap-6">

        {/* Brand Logo */}
        <div className="flex h-12 items-center gap-3 overflow-hidden px-2">
          <img
            src={logo}
            alt="Foodland logo"
            className="h-10 w-10 shrink-0 rounded-lg object-contain"
          />

          <span
            className="
              whitespace-nowrap text-xl font-bold tracking-tight
              bg-gradient-to-r from-[#FB923C] via-[#F97316] to-[#C2410C]
              bg-clip-text text-transparent
              opacity-0 transition-opacity duration-200
              group-hover:opacity-100
            "
          >
            Foodland
          </span>
        </div>

        {/* Dashboard */}
        <NavLink
          to="/kitchen/dashboard"
          end
          title="Dashboard"
          aria-label="Dashboard"
          className={({ isActive }) => `
            flex h-12 w-full items-center justify-center
            rounded-xl px-0
            transition-colors duration-200

            group-hover:justify-start
            group-hover:gap-4
            group-hover:px-3

            ${
              isActive
                ? "text-orange-600 group-hover:bg-orange-50"
                : "text-stone-500 hover:bg-stone-50 hover:text-stone-900"
            }
          `}
        >
          {({ isActive }) => (
            <>
              <Home
                size={23}
                strokeWidth={isActive ? 2.5 : 2}
                className="shrink-0"
              />

              <span
                className="
                  hidden whitespace-nowrap text-sm font-medium
                  group-hover:inline
                "
              >
                Dashboard
              </span>
            </>
          )}
        </NavLink>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
          className="
            mt-auto flex h-12 w-full items-center justify-center
            rounded-xl px-0 text-stone-500
            transition-colors duration-200
            hover:bg-red-50 hover:text-red-600

            group-hover:justify-start
            group-hover:gap-4
            group-hover:px-3
          "
        >
          <LogOut size={23} className="shrink-0" />

          <span className="hidden whitespace-nowrap text-sm font-medium group-hover:inline">
            Logout
          </span>
        </button>

      </div>
    </nav>
  );
}

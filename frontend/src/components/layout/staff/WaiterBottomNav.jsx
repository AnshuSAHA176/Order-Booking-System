import { NavLink, useNavigate } from "react-router-dom";
import {
  Home,
  BellRing,
  Utensils,
  LogOut,
  ClipboardCheck,
  Ban,
} from "lucide-react";
import { useAuth } from "../../../context/AuthContext.jsx";
import logo from "../../../assets/logo.png";

const NAV_ITEMS = [
  {
    label: "Dashboard",
    path: "/waiter/dashboard",
    icon: Home,
  },
  {
    label: "Waiter Calls",
    path: "/waiter/calls",
    icon: BellRing,
  },
  {
    label: "Menu",
    path: "/waiter/menu",
    icon: Utensils,
  },
  {
    label: "Ready Orders",
    path: "/waiter/ready-preparing",
    icon: ClipboardCheck,
  },
  {
    label: "Cancelled",
    path: "/waiter/cancelled-orders",
    icon: Ban,
  },
];

export default function WaiterBottomNav() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <nav
      className="
        group fixed bottom-0 left-0 z-50 w-full
        border-t border-stone-200 bg-white
        px-3 py-2

        md:bottom-0 md:top-0
        md:h-screen md:w-[76px]
        md:overflow-hidden
        md:border-r md:border-t-0
        md:px-3 md:py-6
        md:transition-[width] md:duration-300
        md:ease-in-out
        md:hover:w-[220px]
        md:hover:shadow-xl
      "
    >
      <div
        className="
          flex items-center justify-around
          md:h-full md:flex-col md:items-stretch
          md:justify-start md:gap-5
        "
      >
        {/* Brand Logo */}
        <div
          className="
            hidden h-12 items-center gap-3
            overflow-hidden px-2
            md:flex
          "
        >
          <img
            src={logo}
            alt="Foodland logo"
            className="h-10 w-10 shrink-0 rounded-lg object-contain"
          />

          <span
            className="
                whitespace-nowrap text-xl font-bold
                tracking-tight
                bg-gradient-to-r from-[#FB923C] via-[#F97316] to-[#C2410C]
                bg-clip-text text-transparent
                opacity-0 transition-opacity duration-200
                group-hover:opacity-100
            "
          >
            Foodland
          </span>
        </div>

        {/* Navigation Items */}
        <div
          className="
             flex flex-1 items-center justify-around
    md:flex-col md:items-stretch md:justify-start
    md:gap-6
          "
        >
          {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/waiter/dashboard"}
              title={label}
              aria-label={label}
              className={({ isActive }) => `
                flex flex-1 items-center justify-center
                rounded-xl py-3
                transition-colors duration-200

                md:flex-none md:justify-start
                md:gap-4 md:px-3 md:py-3

                ${
                  isActive
                    ? "text-orange-600"
                    : "text-stone-500 hover:text-stone-900 md:hover:bg-stone-50"
                }
              `}
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={23}
                    strokeWidth={isActive ? 2 : 1.3}
                    className="shrink-0"
                  />

                  <span
                    className="
                      hidden whitespace-nowrap
                      text-sm font-medium
                      md:block md:opacity-0
                      md:transition-opacity md:duration-200
                      md:group-hover:opacity-100
                    "
                  >
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
          className="
            hidden items-center justify-center
            rounded-xl py-3 text-stone-500
            transition-colors hover:bg-red-50
            hover:text-red-600

            md:flex md:justify-start md:gap-4
            md:px-3 md:py-3.5
          "
        >
          <LogOut size={23} className="shrink-0" />

          <span
            className="
              whitespace-nowrap text-sm font-medium
              opacity-0 transition-opacity duration-200
              group-hover:opacity-100
            "
          >
            Logout
          </span>
        </button>
      </div>
    </nav>
  );
}

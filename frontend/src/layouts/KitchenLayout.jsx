
import { Outlet } from "react-router-dom";
import KitchenNavbar from "../components/layout/staff/KitchenNavbar.jsx";
import KitchenBottomNav from "../components/layout/staff/KitchenBottomNav.jsx";

export default function KitchenLayout() {
  return (
    <div className="min-h-screen bg-[#F8F7F4]">

      <KitchenBottomNav />

      {/* Main area adjusts with sidebar */}
      <div
        className="
          min-h-screen
          ml-0 pb-20

          md:ml-[76px] md:pb-0
          md:transition-[margin-left]
          md:duration-300
          md:ease-in-out
          md:peer-hover:ml-[250px]
        "
      >
        <div className="block lg:hidden">
        <KitchenNavbar />
        </div>

        <main className="min-h-[calc(100vh-72px)]">
          <Outlet />
        </main>
      </div>

    </div>
  );
}

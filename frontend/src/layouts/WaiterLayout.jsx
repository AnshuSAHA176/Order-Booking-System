
import { Outlet } from "react-router-dom";
import WaiterNavbar from "../components/layout/staff/WaiterNavbar.jsx";
import WaiterBottomNav from "../components/layout/staff/WaiterBottomNav.jsx";

export default function WaiterLayout() {
  return (
    <div className="min-h-screen bg-[#F8F7F4]">

      <WaiterBottomNav />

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
        <WaiterNavbar />
        </div>

        <main className="min-h-[calc(100vh-72px)]">
          <Outlet />
        </main>
      </div>

    </div>
  );
}

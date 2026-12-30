import { Outlet } from "react-router-dom";
import CustomerNavbar from "../components/layout/customer/CustomerNavbar.jsx";
import CustomerFooter from "../components/layout/customer/CustomerFooter.jsx";
import BottomCartBar from "../components/layout/customer/BottomCartBar.jsx";
import CallWaiterButton from "../components/layout/customer/CallWaiterButton.jsx";

export default function CustomerLayout() {
  return (
    <div className="flex min-h-screen flex-col">

      <CustomerNavbar />

      <main className="flex-1">
        <Outlet />
      </main>
      
      <CustomerFooter />

      <BottomCartBar />

      <CallWaiterButton />
    </div>
  );
}

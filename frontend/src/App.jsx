import { Route, Routes } from "react-router-dom";

import CustomerEntry from "./pages/customer/CustomerEntry.jsx";
import FoodMenu from "./pages/customer/FoodMenu.jsx";
import CustomerLayout from "./layouts/CustomerLayout.jsx";
import CartPage from "./pages/customer/CartPage.jsx";

import PageTransition from "./components/PageTransition.jsx";
import CustomerEntryFlow from "./components/entry_animation/CustomerEntryFlow.jsx";

import Login from "./pages/auth/Login.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import RoleProtectedRoute from "./components/RoleProtectedRoute.jsx";

import BossDashboard from "./pages/admin/BossDashboard.jsx";
import WaiterDashboard from "./pages/staff/waiter/WaiterDashboard.jsx";
import KitchenDashboard from "./pages/staff/KitchenDashboard.jsx";
import WaiterLayout from "./layouts/WaiterLayout.jsx";

import WaiterCalls from "./pages/staff/waiter/WaiterCalls.jsx";
import WaiterMenu from "./pages/staff/waiter/WaiterMenu.jsx";
import PreparingOrders from "./pages/staff/PreparingOrders.jsx";
import CancelOrders from "./pages/staff/waiter/CancelOrder.jsx";
import KitchenLayout from "./layouts/KitchenLayout.jsx";
import RoleBaseLayout from "./layouts/RoleBaseLayout.jsx";

export default function App() {
  return (
    <>
      <PageTransition>
        <Routes>
          <Route path="/" element={<CustomerEntry />} />

          <Route path="/login" element={<Login />} />

          <Route element={<CustomerLayout />}>
            <Route path="/menu" element={<FoodMenu />} />
          </Route>

          <Route path="/cart" element={<CartPage />} />

          <Route element={<ProtectedRoute />}>

            <Route element={<RoleProtectedRoute allowedRoles={["admin"]} />}>
              <Route
                path="/boss/dashboard" 
                element={<BossDashboard />} 
              />
            </Route>

            <Route element={<RoleProtectedRoute allowedRoles={["waiter"]}/>}>
              <Route element={<WaiterLayout/>} >
                <Route 
                  path="/waiter/dashboard" 
                  element={<WaiterDashboard />} 
                />

                <Route
                  path="/waiter/calls"
                  element={<WaiterCalls/>} 
                />

                <Route
                  path="/waiter/menu"
                  element={<WaiterMenu/>} 
                />

              </Route>

            </Route>

            <Route element={<RoleProtectedRoute allowedRoles={["kitchen"]} />}>
              <Route element={<KitchenLayout />}>
                <Route 
                  path="/kitchen/dashboard" 
                  element={<KitchenDashboard />} 
                />
              </Route> 
            </Route>

            <Route element={<RoleProtectedRoute allowedRoles={["admin", "waiter", "kitchen"]} />}>
              <Route element={<RoleBaseLayout />}> 
                <Route 
                  path="/waiter/ready-preparing"
                  element={<PreparingOrders />}
                />

                <Route 
                    path="/waiter/cancelled-orders"
                    element={<CancelOrders/>} 
                  />
              </Route>
            </Route>

          </Route>
        </Routes>
      </PageTransition>

      <CustomerEntryFlow />
    </>
  );
}

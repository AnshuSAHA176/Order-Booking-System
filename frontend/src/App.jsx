import { useCallback, useState } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";

import CustomerEntry from "./pages/customer/CustomerEntry.jsx";
import FoodMenu from "./pages/customer/FoodMenu.jsx";
import CustomerLayout from "./layouts/CustomerLayout.jsx";
import CartPage from "./pages/customer/CartPage.jsx";

import PageTransition from "./components/PageTransition.jsx";
import CustomerEntryFlow from "./components/entry_animation/CustomerEntryFlow.jsx";

export default function App() {
  return (
    <>
      <PageTransition>
        <Routes>
          <Route path="/" element={<CustomerEntry />} />

          <Route element={<CustomerLayout />}>
            <Route path="/menu" element={<FoodMenu />} />
          </Route>

          <Route path="/cart" element={<CartPage />} />
        </Routes>
      </PageTransition>

      <CustomerEntryFlow />
      
    </>
  );
}

import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import ROLE_HASHES from "../hook/roleHash.js";
import WaiterLayout from "./WaiterLayout.jsx";
import KitchenLayout from "./KitchenLayout.jsx";

export default function RoleBaseLayout() {
  const { hashRole } = useAuth();

  if (hashRole === ROLE_HASHES.waiter) return <WaiterLayout />;

  if (hashRole === ROLE_HASHES.kitchen) return <KitchenLayout />;

  if (hashRole === ROLE_HASHES.admin) return <Outlet />;

  return <Navigate to="/login" replace />;
}
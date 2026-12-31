import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute() {
  const { hashRole } = useAuth();

  if (!hashRole) {
    return <Navigate to={"/login"} replace={true}/>;
  }

  return <Outlet />;
}

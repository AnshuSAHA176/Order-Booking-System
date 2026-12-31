import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import ROLE_HASHES from "../hook/roleHash.js";

export default function RoleProtectedRoute({ allowedRoles }) {
  const { hashRole } = useAuth();

  if (!hashRole) {
    return <Navigate to="/login" replace />;
  }

  const isAuthorized = allowedRoles.some(
    (role) => ROLE_HASHES[role] === hashRole,
  );

  if (!isAuthorized) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
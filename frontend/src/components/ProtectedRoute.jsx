import { Navigate, Outlet } from "react-router-dom";
import { isLoggedIn } from "../services/auth";

export default function ProtectedRoute() {
  const guest = localStorage.getItem("guest") === "true";
  const authenticated = isLoggedIn();

  if (!authenticated && !guest) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

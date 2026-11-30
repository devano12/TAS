import { Navigate, Outlet } from "react-router";

const ProtectedRoute = ({ adminOnly = false }) => {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly) {
    let user = {};
    try {
      user = JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
      user = {};
    }
    if (user.role !== "admin") {
      return <Navigate to="/pos" replace />;
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;


import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-input">
        <p className="text-sm text-muted">
          Checking authentication...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const dashboardRoutes = {
      CUSTOMER: "/customer/dashboard",
      TECHNICIAN: "/technician/dashboard",
      ADMIN: "/admin/dashboard",
    };

    return (
      <Navigate
        to={dashboardRoutes[user.role] || "/"}
        replace
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;

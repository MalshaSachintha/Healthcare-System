import { Navigate } from "react-router-dom";
import { getStoredUser, getStoredToken } from "../../utils/auth.js";

export default function ProtectedRoute({ allowedRoles, children }) {
  const token = getStoredToken();
  const user = getStoredUser();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}

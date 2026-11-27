import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user } = useAuth();

  // Login nahi hai toh login page par bhejo
  if (!user) return <Navigate to="/login" />;

  // Admin page hai lekin user admin nahi hai
  if (adminOnly && user.role !== "admin") return <Navigate to="/" />;

  return children;
};

export default ProtectedRoute;
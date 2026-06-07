import { Navigate } from "react-router-dom";
import { useStore } from "../data/store";

export default function ProtectedRoute({ role, children }) {
  const { currentUser } = useStore();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (role && currentUser.role !== role) {
    return <Navigate to={currentUser.role === "admin" ? "/admin" : "/manager"} replace />;
  }
  return children;
}

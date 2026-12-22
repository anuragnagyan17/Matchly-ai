import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useDemo } from "../context/DemoContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const { isDemoMode } = useDemo();

  if (loading && !isDemoMode) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-muted">
        Loading session...
      </div>
    );
  }

  if (!user && !isDemoMode) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

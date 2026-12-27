import { Navigate } from "react-router-dom";

import { useAuth } from "../context/useAuth";

const ProtectedRoute = ({ children }) => {
  const { authLoading, isAdmin } = useAuth();

  if (authLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#0f1720",
          color: "#ffffff",
          fontWeight: 800,
        }}
      >
        Loading admin panel...
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

export default ProtectedRoute;

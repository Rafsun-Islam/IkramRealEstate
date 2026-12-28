import { Outlet } from "react-router-dom";
import { AuthProvider } from "./AuthContext";

export default function AdminSession() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}

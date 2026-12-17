import { Navigate, Outlet } from 'react-router';
import { useAuthStore } from '../store/authStore';

export function ProtectedRoute() {
  const isAuthenticated = Boolean(useAuthStore((state) => state.token));

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

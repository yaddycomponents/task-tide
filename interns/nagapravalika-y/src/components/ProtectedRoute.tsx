import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuthStore } from '../store';

/**
 * Guards private routes during render using reactive Zustand auth state.
 */
export function ProtectedRoute() {
  const location = useLocation();
  const token = useAuthStore((state) => state.token);

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

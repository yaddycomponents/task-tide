// Redirects signed-out visitors before rendering a protected route.
import { Navigate, Outlet } from 'react-router'
import { useAuthStore } from '../store/authStore'

export function ProtectedRoute() {
  const token = useAuthStore((state) => state.token)

  if (!token) {
    // Replace avoids leaving the blocked URL in this browser history entry.
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

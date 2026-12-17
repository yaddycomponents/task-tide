import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuthStore } from '../store/authStore.ts'

export function ProtectedRoute() {
  const token = useAuthStore((state) => state.token)
  const location = useLocation()

  if (!token) {
    return <Navigate replace state={{ from: location }} to="/login" />
  }

  return <Outlet />
}

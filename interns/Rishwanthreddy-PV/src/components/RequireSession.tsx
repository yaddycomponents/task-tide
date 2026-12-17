import { Navigate, Outlet } from 'react-router'

type RequireSessionProps = {
  hasSession: boolean
}

export function RequireSession({ hasSession }: RequireSessionProps) {
  if (!hasSession) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
